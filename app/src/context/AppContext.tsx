import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type {
  Restaurant,
  TakeoutShop,
  UserProfile,
  FootprintEntry,
  BillEntry,
  SchedulePlan,
  TabName,
} from '@/types';
import { STORAGE_KEYS } from '@/types';
import { getItem, setItem, generateId } from '@/utils/storage';

interface AppState {
  restaurants: Restaurant[];
  takeouts: TakeoutShop[];
  user: UserProfile;
  footprints: FootprintEntry[];
  bills: BillEntry[];
  schedules: SchedulePlan[];
  activeTab: TabName;
  searchQuery: string;
  feedbackQueue: string[]; // restaurant IDs needing feedback
  showFeedback: boolean;
  currentFeedbackId: string | null;
}

type Action =
  | { type: 'SET_RESTAURANTS'; payload: Restaurant[] }
  | { type: 'ADD_RESTAURANT'; payload: Restaurant }
  | { type: 'UPDATE_RESTAURANT'; payload: Restaurant }
  | { type: 'DELETE_RESTAURANT'; payload: string }
  | { type: 'SET_TAKEOUTS'; payload: TakeoutShop[] }
  | { type: 'ADD_TAKEOUT'; payload: TakeoutShop }
  | { type: 'UPDATE_TAKEOUT'; payload: TakeoutShop }
  | { type: 'DELETE_TAKEOUT'; payload: string }
  | { type: 'SET_USER'; payload: UserProfile }
  | { type: 'UPDATE_USER'; payload: Partial<UserProfile> }
  | { type: 'SET_FOOTPRINTS'; payload: FootprintEntry[] }
  | { type: 'ADD_FOOTPRINT'; payload: FootprintEntry }
  | { type: 'SET_BILLS'; payload: BillEntry[] }
  | { type: 'ADD_BILL'; payload: BillEntry }
  | { type: 'SET_SCHEDULES'; payload: SchedulePlan[] }
  | { type: 'ADD_SCHEDULE'; payload: SchedulePlan }
  | { type: 'SET_TAB'; payload: TabName }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'ADD_FEEDBACK_QUEUE'; payload: string }
  | { type: 'SHOW_FEEDBACK'; payload: string }
  | { type: 'HIDE_FEEDBACK' }
  | { type: 'LOAD_STATE' };

const defaultUser: UserProfile = {
  id: generateId(),
  name: '我',
  favoriteTastes: [],
  budgetPreference: 'moderate',
  favoriteTraffic: '步行',
  hungerLevel: 5,
  isHungry: false,
};

const initialState: AppState = {
  restaurants: [],
  takeouts: [],
  user: defaultUser,
  footprints: [],
  bills: [],
  schedules: [],
  activeTab: 'home',
  searchQuery: '',
  feedbackQueue: [],
  showFeedback: false,
  currentFeedbackId: null,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_RESTAURANTS':
      return { ...state, restaurants: action.payload };
    case 'ADD_RESTAURANT':
      return { ...state, restaurants: [action.payload, ...state.restaurants] };
    case 'UPDATE_RESTAURANT': {
      const idx = state.restaurants.findIndex(r => r.id === action.payload.id);
      if (idx === -1) return state;
      const updated = [...state.restaurants];
      updated[idx] = action.payload;
      return { ...state, restaurants: updated };
    }
    case 'DELETE_RESTAURANT':
      return { ...state, restaurants: state.restaurants.filter(r => r.id !== action.payload) };
    case 'SET_TAKEOUTS':
      return { ...state, takeouts: action.payload };
    case 'ADD_TAKEOUT':
      return { ...state, takeouts: [action.payload, ...state.takeouts] };
    case 'UPDATE_TAKEOUT': {
      const tIdx = state.takeouts.findIndex(t => t.id === action.payload.id);
      if (tIdx === -1) return state;
      const tUpdated = [...state.takeouts];
      tUpdated[tIdx] = action.payload;
      return { ...state, takeouts: tUpdated };
    }
    case 'DELETE_TAKEOUT':
      return { ...state, takeouts: state.takeouts.filter(t => t.id !== action.payload) };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    case 'SET_FOOTPRINTS':
      return { ...state, footprints: action.payload };
    case 'ADD_FOOTPRINT':
      return { ...state, footprints: [action.payload, ...state.footprints] };
    case 'SET_BILLS':
      return { ...state, bills: action.payload };
    case 'ADD_BILL':
      return { ...state, bills: [action.payload, ...state.bills] };
    case 'SET_SCHEDULES':
      return { ...state, schedules: action.payload };
    case 'ADD_SCHEDULE':
      return { ...state, schedules: [action.payload, ...state.schedules] };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };
    case 'ADD_FEEDBACK_QUEUE': {
      if (state.feedbackQueue.includes(action.payload)) return state;
      return { ...state, feedbackQueue: [...state.feedbackQueue, action.payload] };
    }
    case 'SHOW_FEEDBACK': {
      const restId = action.payload;
      const queue = state.feedbackQueue.filter(id => id !== restId);
      return { ...state, showFeedback: true, currentFeedbackId: restId, feedbackQueue: queue };
    }
    case 'HIDE_FEEDBACK':
      return { ...state, showFeedback: false, currentFeedbackId: null };
    case 'LOAD_STATE': {
      return {
        ...state,
        restaurants: getItem(STORAGE_KEYS.RESTAURANTS, []),
        takeouts: getItem(STORAGE_KEYS.TAKEOUTS, []),
        user: getItem(STORAGE_KEYS.USER_PROFILE, defaultUser),
        footprints: getItem(STORAGE_KEYS.FOOTPRINTS, []),
        bills: getItem(STORAGE_KEYS.BILLS, []),
        schedules: getItem(STORAGE_KEYS.SCHEDULES, []),
        feedbackQueue: getItem(STORAGE_KEYS.FEEDBACK_QUEUE, []),
      };
    }
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  loadData: () => void;
  saveFeedbackQueue: (queue: string[]) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const loadData = useCallback(() => {
    dispatch({ type: 'LOAD_STATE' });
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setItem(STORAGE_KEYS.RESTAURANTS, state.restaurants);
  }, [state.restaurants]);

  useEffect(() => {
    setItem(STORAGE_KEYS.TAKEOUTS, state.takeouts);
  }, [state.takeouts]);

  useEffect(() => {
    setItem(STORAGE_KEYS.USER_PROFILE, state.user);
  }, [state.user]);

  useEffect(() => {
    setItem(STORAGE_KEYS.FOOTPRINTS, state.footprints);
  }, [state.footprints]);

  useEffect(() => {
    setItem(STORAGE_KEYS.BILLS, state.bills);
  }, [state.bills]);

  useEffect(() => {
    setItem(STORAGE_KEYS.SCHEDULES, state.schedules);
  }, [state.schedules]);

  const saveFeedbackQueue = useCallback((queue: string[]) => {
    setItem(STORAGE_KEYS.FEEDBACK_QUEUE, queue);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, loadData, saveFeedbackQueue }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
