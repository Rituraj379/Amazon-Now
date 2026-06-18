import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const { user, setIsLoginModalOpen } = useContext(AuthContext);
  const navigate = useNavigate();
  const [timeContext, setTimeContext] = useState("");
  const [recommendedBundles, setRecommendedBundles] = useState([]);

  useEffect(() => {
    // 📅 Smart Time & Calendar Inference Loop
    const hours = new Date().getHours();
    const dayOfMonth = new Date().getDate();
    let dynamicGreeting = hours < 12 ? "Good Morning" : hours < 17 ? "Good Afternoon" : "Good Evening";
    
    setTimeContext(`${dynamicGreeting} | Mid-Month Shopping Window`);

    // 🎯 Predictive Matrix Engine based on explicit user profile data logs
    if (user) {
      if (user.role.includes("Parent")) {
        setRecommendedBundles([
          { id: "b_baby_essentials", name: "Newborn Baby Care Nest", price: "₹2,499", match: "98% Match Based on Profile", items: ["Baby Monitor", "Diapers Pack", "Baby Carrier"] },
          { id: "b_baby_nutrition", name: "Infant Care & Sterilization Bundle", price: "₹3,199", match: "89% Tailored Extra", items: ["Bottle Warmer", "Pacifier Set"] }
        ]);
      } else {
        // Default Tech/Engineer Profile
        setRecommendedBundles([
          { id: "b_dev_setup", name: "High-Performance Workspace Configuration", price: "₹59,397", match: "99% High Value Match", items: ["HP EliteBook Laptop", "LG Ultrawide Monitor", "Wireless Mouse"] },
          { id: "b_ergonomics", name: "Developer Posture & Utility Kit", price: "₹4,398", match: "92% Recommendation", items: ["Laptop Riser stand", "LED Desk Organizer Lamp"] }
        ]);
      }
    } else {
      // General Fallback Trending Feeds
      setRecommendedBundles([
        { id: "b_trending_office", name: "Trending Developer Workstation Setup", price: "₹59,397", match: "Amazon Hot Trend Today", items: ["HP Laptop", "Mechanical Keyboard", "Logitech Mouse"] },
        { id: "b_trending_home", name: "Smart Living Room Electronics Deck", price: "₹34,490", match: "Weekend Deal Drop", items: ["Samsung Smart TV 4K", "JBL Soundbar Speaker"] }
      ]);
    }
  }, [user]);

  const handleQuickLaunchBundle = (bundleName) => {
    // Direct link loop wrapper to forward prompt inputs straight into your Copilot Pipeline
    navigate('/copilot', { state: { prefilledPrompt: `I want to configure the ${bundleName}` } });
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-white p-8">
      {/* Upper Context Header Banner */}
      <div className="max-w-7xl mx-auto bg-gradient-to-r from-[#1A1F2C] to-[#121620] border border-gray-800 rounded-xl p-6 mb-8 flex justify-between items-center shadow-xl">
        <div>
          <span className="text-xs font-mono tracking-widest text-[#FF9900] uppercase">{timeContext}</span>
          <h1 className="text-2xl font-bold mt-1 text-white">
            {user ? `Welcome back, ${user.name}` : "Discover Intelligent Smart Shopping Packages"}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {user ? `Active Workspace Mode: ${user.buying_habits}` : "Sign in to open personalized automated monthly restock logs."}
          </p>
        </div>
        {!user && (
          <button 
            onClick={() => setIsLoginModalOpen(true)}
            className="bg-[#FF9900] hover:bg-[#df8602] text-black text-xs font-bold px-5 py-2.5 rounded-lg transition-all"
          >
            Sign In for Custom Feeds
          </button>
        )}
      </div>

      {/* Grid Dashboard Segment */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {recommendedBundles.map((bundle) => (
          <div key={bundle.id} className="bg-[#161B26] border border-gray-800 rounded-xl p-6 flex flex-col justify-between hover:border-gray-700 transition-all shadow-md">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono bg-gray-900 text-[#FF9900] border border-gray-800 px-2.5 py-0.5 rounded-full">
                  {bundle.match}
                </span>
                <span className="text-xl font-bold text-white">{bundle.price}</span>
              </div>
              <h3 className="text-lg font-bold mt-3 text-white tracking-tight">{bundle.name}</h3>
              
              <div className="mt-4 space-y-2">
                <p className="text-xs text-gray-400 uppercase tracking-wider font-mono">Included Stack Components:</p>
                <div className="flex flex-wrap gap-2">
                  {bundle.items.map((item, idx) => (
                    <span key={idx} className="text-xs bg-[#202738] text-gray-300 px-3 py-1 rounded-md border border-gray-800">
                      📦 {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={() => handleQuickLaunchBundle(bundle.name)}
              className="mt-6 w-full bg-[#202738] hover:bg-[#2a334a] border border-gray-700 text-white font-medium text-xs py-2.5 rounded-lg transition-all"
            >
              Configure & Verify Bundle with AI Copilot →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}