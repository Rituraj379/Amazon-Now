import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

// 👥 Comprehensive Hackathon Mock User Registry
const MOCK_PROFILES = {
  engineer: {
    id: "usr_dev_01",
    name: "Rituraj Singh",
    role: "Senior Systems Engineer",
    avatar_color: "#8B5CF6", // Purple
    buying_habits: "Late-night hardware optimizations, premium mobile dev workspace ergonomics",
    default_prompt_hint: "Configure a multi-screen system workstation setup for my development team",
    recent_searches: ["laptop", "mechanical keyboard", "4k monitor", "ergonomic riser"],
    recent_orders: ["prod_hp_laptop"]
  },
  chef: {
    id: "usr_chef_04",
    name: "Ayush Garg",
    role: "Culinary Specialist & Society Head",
    avatar_color: "#10B981", // Green
    buying_habits: "First-week grocery cycles, gourmet Mediterranean cooking ingredients, bulk event hosting restocks",
    default_prompt_hint: "I want to make premium authentic Italian pasta for my weekend guests",
    recent_searches: ["pasta", "olive oil", "marinara sauce", "grocery spice"],
    recent_orders: ["prod_barilla_pasta"]
  },
  enterprise: {
    id: "usr_corp_03",
    name: "Jeff Bezos",
    role: "Executive Board Director",
    avatar_color: "#3B82F6", // Blue
    buying_habits: "Top-tier premium ecosystems, corporate luxury computing, high-end travel gear",
    default_prompt_hint: "Configure a high-performance executive office workspace setup with top-tier hardware",
    recent_searches: ["premium monitor", "apple mouse", "wireless keyboard", "backpack"],
    recent_orders: ["prod_lg_ultrawide_monitor"]
  },
  parent: {
    id: "usr_parent_02",
    name: "Ananya Sharma",
    role: "Pediatric Nurse & Parent Mode",
    avatar_color: "#EC4899", // Pink
    buying_habits: "Frequent diaper kit restocks, baby skin safety combos, organic infant nutrition tracking",
    default_prompt_hint: "I need to coordinate a baby diaper pack combo kit featuring high absorbency variables",
    recent_searches: ["diapers", "baby care wipes", "infant formula", "baby wash"],
    recent_orders: ["prod_pampers_diapers"]
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Hydrate user session memory state cleanly on boot load
  useEffect(() => {
    const savedUser = localStorage.getItem('amazon_now_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('amazon_now_user');
      }
    }
  }, []);

  const loginMockUser = (profileKey) => {
    const selectedProfile = MOCK_PROFILES[profileKey];
    if (selectedProfile) {
      setUser(selectedProfile);
      localStorage.setItem('amazon_now_user', JSON.stringify(selectedProfile));
    }
    setIsLoginModalOpen(false);
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('amazon_now_user');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoginModalOpen, 
      setIsLoginModalOpen, 
      loginMockUser, 
      logoutUser,
      availableProfiles: MOCK_PROFILES // Shared registry lets login modals loop over options dynamically
    }}>
      {children}
    </AuthContext.Provider>
  );
};