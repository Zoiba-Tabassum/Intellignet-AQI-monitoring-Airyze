

import { BADGE_DEFINITIONS, checkBadgeEligibility } from './badges.js';
import axios from 'axios';

const API_URL = 'http://localhost:5000';
const SYNC_DELAY = 30000; // 30 seconds
const STORAGE_KEY = 'badge_progress';
const EARNED_BADGES_KEY = 'earned_badges';

class BadgeTracker {
  constructor() {
    this.progress = this.loadProgress();
    this.earnedBadges = this.loadEarnedBadges();
    this.syncTimeout = null;
    this.onBadgeEarned = null; // Callback for badge unlock celebrations
    this.onSyncStart = null; // Callback when sync starts
    this.onSyncComplete = null; // Callback when sync completes
  }

  
  loadProgress() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading badge progress:', error);
    }
    return {
      aqi_checks: 0,
      last_check_date: null,
      reports_submitted: 0,
      upvotes_given: 0,
      downvotes_given: 0,
      quizzes_completed: 0,
      alerts_opened: 0,
      cities_viewed: []
    };
  }

  
  loadEarnedBadges() {
    try {
      const stored = localStorage.getItem(EARNED_BADGES_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading earned badges:', error);
    }
    return [];
  }

  
  saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch (error) {
      console.error('Error saving badge progress:', error);
    }
  }

  
  saveEarnedBadges() {
    try {
      localStorage.setItem(EARNED_BADGES_KEY, JSON.stringify(this.earnedBadges));
    } catch (error) {
      console.error('Error saving earned badges:', error);
    }
  }

  
  initialize(userData) {
    if (userData.badges && Array.isArray(userData.badges)) {
      this.earnedBadges = userData.badges;
      this.saveEarnedBadges();
    }
    if (userData.progress) {
      this.progress = { ...this.progress, ...userData.progress };
      this.saveProgress();
    }
  }

  
  trackAction(actionType, data = null) {
    switch (actionType) {
      case 'aqi_check':
        this.updateStreak();
        break;
      case 'report_submit':
        this.incrementCounter('reports_submitted');
        break;
      case 'upvote':
        this.incrementCounter('upvotes_given');
        break;
      case 'downvote':
        this.incrementCounter('downvotes_given');
        break;
      case 'quiz_complete':
        this.incrementCounter('quizzes_completed');
        break;
      case 'alert_opened':
        this.incrementCounter('alerts_opened');
        break;
      case 'city_view':
        if (data) {
          this.addToSet('cities_viewed', data);
        }
        break;
      default:
        console.warn(`Unknown action type: ${actionType}`);
        return;
    }

    this.saveProgress();
    this.checkBadgeUnlocks();
    this.scheduleSyncToSupabase();
  }

  
  updateStreak() {
    const today = new Date().toDateString();
    const lastCheck = this.progress.last_check_date;

    if (lastCheck) {
      const lastCheckDate = new Date(lastCheck);
      const todayDate = new Date(today);
      const diffTime = todayDate - lastCheckDate;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        this.progress.aqi_checks += 1;
      } else if (diffDays > 1) {
        this.progress.aqi_checks = 1;
      }
    } else {
      this.progress.aqi_checks = 1;
    }

    this.progress.last_check_date = today;
  }

  
  incrementCounter(key) {
    if (typeof this.progress[key] === 'number') {
      this.progress[key] += 1;
    } else {
      this.progress[key] = 1;
    }
  }

  
  addToSet(key, value) {
    if (!Array.isArray(this.progress[key])) {
      this.progress[key] = [];
    }
    if (!this.progress[key].includes(value)) {
      this.progress[key].push(value);
    }
  }

  
  checkBadgeUnlocks() {
    const newlyEarned = [];

    BADGE_DEFINITIONS.forEach(badge => {
      if (this.hasBadge(badge.id)) {
        return;
      }
      if (checkBadgeEligibility(badge.id, this.progress)) {
        this.awardBadge(badge);
        newlyEarned.push(badge);
      }
    });

    return newlyEarned;
  }

  
  hasBadge(badgeId) {
    return this.earnedBadges.some(badge => badge.name === badgeId || badge.id === badgeId);
  }

  
  awardBadge(badge) {
    const earnedBadge = {
      id: badge.id,
      name: badge.name,
      earned: new Date().toISOString(),
      progress: this.progress[badge.trackingKey]
    };

    this.earnedBadges.push(earnedBadge);
    this.saveEarnedBadges();
    if (this.onBadgeEarned) {
      this.onBadgeEarned(badge);
    }
    this.syncToSupabase(true);
  }

  
  scheduleSyncToSupabase(immediate = false) {
    if (this.syncTimeout) {
      clearTimeout(this.syncTimeout);
    }

    if (immediate) {
      this.syncToSupabase();
    } else {
      this.syncTimeout = setTimeout(() => {
        this.syncToSupabase();
      }, SYNC_DELAY);
    }
  }

  
  async syncToSupabase(immediate = false) {
    if (this.onSyncStart) {
      this.onSyncStart();
    }

    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        console.warn('No user found, skipping badge sync');
        if (this.onSyncComplete) {
          this.onSyncComplete();
        }
        return;
      }

      const user = JSON.parse(userStr);
      if (!user.id) {
        console.warn('No user ID found, skipping badge sync');
        if (this.onSyncComplete) {
          this.onSyncComplete();
        }
        return;
      }

      const response = await axios.patch(
        `${API_URL}/auth/badges/${user.id}`,
        {
          badges: this.earnedBadges,
          progress: this.progress
        }
      );

      if (immediate) {
        console.log('Badge earned - synced immediately to Supabase');
      }
      if (this.onSyncComplete) {
        this.onSyncComplete();
      }

      return response.data;
    } catch (error) {
      console.error('Error syncing badges to Supabase:', error);
      if (this.onSyncComplete) {
        this.onSyncComplete();
      }
      if (error.response?.status !== 401) {
        this.retrySync();
      }
      
      throw error;
    }
  }

  
  retrySync(attempt = 1) {
    if (attempt > 3) {
      console.error('Max retry attempts reached for badge sync');
      return;
    }

    const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
    setTimeout(() => {
      this.syncToSupabase()
        .catch(() => this.retrySync(attempt + 1));
    }, delay);
  }

  
  getAllProgress() {
    const progressMap = {};
    
    BADGE_DEFINITIONS.forEach(badge => {
      const userProgress = this.progress[badge.trackingKey];
      let current = 0;

      if (Array.isArray(userProgress)) {
        current = userProgress.length;
      } else if (typeof userProgress === 'number') {
        current = userProgress;
      }

      progressMap[badge.id] = {
        current,
        threshold: badge.threshold,
        percentage: Math.min(100, Math.round((current / badge.threshold) * 100)),
        earned: this.hasBadge(badge.id)
      };
    });

    return progressMap;
  }

  
  clear() {
    this.progress = this.loadProgress(); // Reset to defaults
    this.earnedBadges = [];
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EARNED_BADGES_KEY);
    
    if (this.syncTimeout) {
      clearTimeout(this.syncTimeout);
    }
  }
}
export const badgeTracker = new BadgeTracker();
export default BadgeTracker;
