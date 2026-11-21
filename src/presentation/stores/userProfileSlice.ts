import { StateCreator } from 'zustand';
import {
  FamilyAirProfile,
  FamilyMember,
  HousingEnvelope,
  CommuteHabit,
} from '@/domain/persona/types';
import {
  VulnerabilityMatrix,
  HouseholdVulnerabilityReport,
} from '@/domain/persona/VulnerabilityMatrix';
import type { RootStore } from './index';

export interface UserProfileState {
  profile: FamilyAirProfile;
  vulnerabilityReport: HouseholdVulnerabilityReport;
  location: {
    latitude: number;
    longitude: number;
    city: string;
    neighborhood: string;
  };
  wizardStep: number;
  isWizardOpen: boolean;
  isProfileConfigured: boolean;
}

export interface UserProfileActions {
  setFamilyName: (name: string) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  removeFamilyMember: (memberId: string) => void;
  updateFamilyMember: (memberId: string, updates: Partial<FamilyMember>) => void;
  updateHousing: (housing: Partial<HousingEnvelope>) => void;
  updateCommute: (commute: Partial<CommuteHabit>) => void;
  setPreferredStation: (stationId: string) => void;
  setLocation: (location: {
    latitude: number;
    longitude: number;
    city: string;
    neighborhood: string;
  }) => void;
  setWizardStep: (step: number) => void;
  setIsWizardOpen: (isOpen: boolean) => void;
  recalculateVulnerability: () => void;
  resetProfile: () => void;
  loadProfile: (profile: FamilyAirProfile) => void;
}

export type UserProfileSlice = UserProfileState & UserProfileActions;

const DEFAULT_FAMILY_PROFILE: FamilyAirProfile = {
  id: 'profile-default-sharma',
  familyName: 'Sharma Family',
  members: [
    {
      id: 'mem-1',
      name: 'Rohan Sharma',
      age: 34,
      ageCategory: 'adult',
      conditions: ['none'],
    },
    {
      id: 'mem-2',
      name: 'Priya Sharma',
      age: 32,
      ageCategory: 'adult',
      conditions: ['asthma'],
    },
    {
      id: 'mem-3',
      name: 'Aarav Sharma',
      age: 4,
      ageCategory: 'child',
      conditions: ['none'],
    },
    {
      id: 'mem-4',
      name: 'Savitri Sharma',
      age: 68,
      ageCategory: 'senior',
      conditions: ['cardiac'],
    },
  ],
  housing: {
    type: 'unsealed_masonry',
    airPurifierPresent: false,
    purifierCadrM3H: 0,
    roomVolumeM3: 75,
    weatherstrippingPresent: false,
    indoorPlantsPresent: true,
    cookingFuelType: 'lpg_gas',
  },
  commute: {
    mode: 'solo_car_petrol',
    dailyDistanceKm: 18,
    peakMorningCommute: true,
  },
  preferredStationId: 'DL-DPCC-001',
};

const DEFAULT_VULNERABILITY_REPORT = VulnerabilityMatrix.assessHousehold(DEFAULT_FAMILY_PROFILE);

export const createUserProfileSlice: StateCreator<
  RootStore,
  [],
  [],
  UserProfileSlice
> = (set, get) => ({
  profile: DEFAULT_FAMILY_PROFILE,
  vulnerabilityReport: DEFAULT_VULNERABILITY_REPORT,
  location: {
    latitude: 28.6473,
    longitude: 77.3158,
    city: 'Delhi',
    neighborhood: 'Anand Vihar',
  },
  wizardStep: 1,
  isWizardOpen: false,
  isProfileConfigured: true,

  setFamilyName: (name: string) => {
    set((state) => {
      const updatedProfile = { ...state.profile, familyName: name };
      return { profile: updatedProfile };
    });
  },

  addFamilyMember: (memberData) => {
    set((state) => {
      const newMember: FamilyMember = {
        ...memberData,
        id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      };
      const updatedMembers = [...state.profile.members, newMember];
      const updatedProfile = { ...state.profile, members: updatedMembers };
      const vulnerabilityReport = VulnerabilityMatrix.assessHousehold(updatedProfile);
      return { profile: updatedProfile, vulnerabilityReport };
    });
  },

  removeFamilyMember: (memberId: string) => {
    set((state) => {
      const updatedMembers = state.profile.members.filter((m) => m.id !== memberId);
      const updatedProfile = { ...state.profile, members: updatedMembers };
      const vulnerabilityReport = VulnerabilityMatrix.assessHousehold(updatedProfile);
      return { profile: updatedProfile, vulnerabilityReport };
    });
  },

  updateFamilyMember: (memberId: string, updates: Partial<FamilyMember>) => {
    set((state) => {
      const updatedMembers = state.profile.members.map((m) =>
        m.id === memberId ? { ...m, ...updates } : m
      );
      const updatedProfile = { ...state.profile, members: updatedMembers };
      const vulnerabilityReport = VulnerabilityMatrix.assessHousehold(updatedProfile);
      return { profile: updatedProfile, vulnerabilityReport };
    });
  },

  updateHousing: (housingUpdates: Partial<HousingEnvelope>) => {
    set((state) => {
      const updatedHousing = { ...state.profile.housing, ...housingUpdates };
      const updatedProfile = { ...state.profile, housing: updatedHousing };
      const vulnerabilityReport = VulnerabilityMatrix.assessHousehold(updatedProfile);
      return { profile: updatedProfile, vulnerabilityReport };
    });
  },

  updateCommute: (commuteUpdates: Partial<CommuteHabit>) => {
    set((state) => {
      const updatedCommute = { ...state.profile.commute, ...commuteUpdates };
      const updatedProfile = { ...state.profile, commute: updatedCommute };
      const vulnerabilityReport = VulnerabilityMatrix.assessHousehold(updatedProfile);
      return { profile: updatedProfile, vulnerabilityReport };
    });
  },

  setPreferredStation: (stationId: string) => {
    set((state) => ({
      profile: { ...state.profile, preferredStationId: stationId },
    }));
  },

  setLocation: (location) => {
    set({ location });
  },

  setWizardStep: (step: number) => {
    set({ wizardStep: Math.max(1, Math.min(4, step)) });
  },

  setIsWizardOpen: (isOpen: boolean) => {
    set({ isWizardOpen: isOpen });
  },

  recalculateVulnerability: () => {
    const currentProfile = get().profile;
    const report = VulnerabilityMatrix.assessHousehold(currentProfile);
    set({ vulnerabilityReport: report });
  },

  resetProfile: () => {
    set({
      profile: DEFAULT_FAMILY_PROFILE,
      vulnerabilityReport: DEFAULT_VULNERABILITY_REPORT,
      wizardStep: 1,
      isWizardOpen: false,
      isProfileConfigured: false,
    });
  },

  loadProfile: (profile: FamilyAirProfile) => {
    const report = VulnerabilityMatrix.assessHousehold(profile);
    set({
      profile,
      vulnerabilityReport: report,
      isProfileConfigured: true,
    });
  },
});
