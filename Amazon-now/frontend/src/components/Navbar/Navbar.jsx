import React, { useState, useRef, useEffect, useContext } from 'react';
import { ShoppingCart, User, Search, Grid, LogOut, X, MapPin, ChevronDown, RefreshCw } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext'; 

export default function Navbar({
  manualQuery,
  setManualQuery,
  handleManualSearch,
  cart,
  setIsCartOpen,
  setManualSearchResults,
  setCopilotData,
  setSituation
}) {
  const { 
    user, 
    isLoginModalOpen, 
    setIsLoginModalOpen, 
    loginMockUser, 
    logoutUser, 
    availableProfiles 
  } = useContext(AuthContext);

  // Controlled visibility state variables for the main settings layout dropdown menu
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Closes the dropdown settings view container cleanly if an event registers outside its bounds
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* --- TOP BRAND NAV HEAD --- */}
      <header className="bg-[#131921] text-white px-3 md:px-4 py-2 flex items-center gap-2 md:gap-3 sticky top-0 z-50 shadow-md select-none">
        <div 
          className="flex items-center shrink-0 cursor-pointer px-2 py-1 rounded border border-transparent hover:border-white/70 transition" 
          onClick={() => {
            setManualSearchResults(null);
            setCopilotData(null);
            setSituation('');
            setManualQuery('');
          }}
        >
          <span className="text-2xl font-black text-white tracking-tight">
            amazon<span className="text-[#f3a847] font-semibold ml-0.5">now</span>
          </span>
        </div>

        {/* DELIVER TO LOCATION */}
        <div className="hidden lg:flex items-end shrink-0 cursor-pointer px-2 py-1 rounded border border-transparent hover:border-white/70 transition">
          <MapPin size={18} className="text-gray-300 mb-0.5" />
          <div className="leading-tight ml-0.5">
            <p className="text-[11px] text-gray-300 font-light">Deliver to</p>
            <p className="text-xs font-bold text-white">India</p>
          </div>
        </div>

        {/* SEARCH WITH CATEGORY DROPDOWN */}
        <form onSubmit={(e) => handleManualSearch(e)} className="flex-1 flex rounded overflow-hidden focus-within:ring-2 focus-within:ring-[#f3a847]">
          <select 
            aria-label="Search category"
            className="bg-[#e6e6e6] hover:bg-[#dcdcdc] text-gray-700 text-xs px-2 border-r border-gray-400 focus:outline-none cursor-pointer"
          >
            <option>All</option>
            <option>Electronics</option>
            <option>Baby Care</option>
            <option>Smart TVs</option>
          </select>
          <input
            type="text"
            value={manualQuery}
            onChange={(e) => setManualQuery(e.target.value)}
            placeholder="Search Amazon Now"
            className="flex-1 text-sm text-gray-900 py-2 px-3 focus:outline-none"
          />
          <button 
            type="submit" 
            className="bg-[#f3a847] hover:bg-[#e49635] text-gray-900 px-4 flex items-center justify-center transition border-none cursor-pointer"
          >
            <Search size={20} className="stroke-[2.5]" />
          </button>
        </form>

        <div className="flex items-center space-x-1 text-sm font-medium shrink-0 relative">
          {user ? (
            <div 
              ref={dropdownRef}
              className="relative px-2 py-1 rounded border border-transparent hover:border-white/70 transition cursor-pointer"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="flex items-center gap-1.5">
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shadow"
                  style={{ backgroundColor: user.avatar_color }}
                >
                  {user.name[0]}
                </div>
                <span className="text-sm font-bold text-white max-w-[120px] truncate">{user.name}</span>
                <ChevronDown size={14} className={`text-gray-300 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </div>

              {/* DROPDOWN MENU - Controlled click event toggle mapping */}
              {isDropdownOpen && (
                <div 
                  className="absolute top-[105%] right-0 mt-1 bg-[#1A1F2C] border border-gray-800 rounded-lg shadow-xl p-2 min-w-[180px] animate-fadeIn z-50 text-left"
                  onClick={(e) => event.stopPropagation()}
                >
                  <p className="text-[10px] text-gray-500 font-mono px-2 py-1 uppercase tracking-wider">Role: {user.role}</p>
                  
                  {/* Wording completely remapped from 'Switch Persona' -> 'Switch Profile' */}
                  <button 
                    onClick={() => { setIsLoginModalOpen(true); setIsDropdownOpen(false); }}
                    className="w-full text-left text-xs px-2 py-2 hover:bg-gray-800 rounded text-gray-300 transition flex items-center gap-1.5 border-none bg-transparent font-medium cursor-pointer"
                  >
                    <RefreshCw size={12} className="text-[#f3a847]" /> Switch Profile
                  </button>
                  
                  <button 
                    onClick={() => { logoutUser(); setIsDropdownOpen(false); }}
                    className="w-full text-left text-xs px-2 py-2 hover:bg-red-950/40 text-red-400 rounded transition flex items-center gap-1.5 border-t border-gray-800/60 mt-1 bg-transparent border-none font-medium cursor-pointer"
                  >
                    <LogOut size={12} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div 
              onClick={() => setIsLoginModalOpen(true)}
              className="flex items-center space-x-1 text-gray-200 hover:text-white cursor-pointer px-2 py-1 rounded border border-transparent hover:border-white/70 transition"
            >
              <User size={18} className="text-gray-400" />
              <span className="font-bold">Hello, Sign In</span>
            </div>
          )}

          {/* RETURNS & ORDERS */}
          <div className="hidden md:block leading-tight cursor-pointer px-2 py-1 rounded border border-transparent hover:border-white/70 transition">
            <p className="text-[11px] text-gray-300 font-light">Returns</p>
            <p className="text-xs font-bold text-white">& Orders</p>
          </div>

          <div 
            onClick={() => setIsCartOpen(true)} 
            className="relative text-gray-200 hover:text-white cursor-pointer flex items-center gap-1.5 font-bold px-2 py-1 rounded border border-transparent hover:border-white/70 transition"
          >
            <ShoppingCart className="text-[#f3a847]" size={26} />
            {cart.length > 0 && (
              <span className="absolute top-0 left-5 bg-[#f3a847] text-[#131921] text-[10px] font-black rounded-full h-4 w-4 flex items-center justify-center border border-[#131921]">
                {cart.reduce((s, i) => s + i.qty, 0)}
              </span>
            )}
            <span className="tracking-wide">Cart</span>
          </div>
        </div>
      </header>

      {/* SUB DEPARTMENTS BAR */}
      <nav className="bg-[#232f3e] text-white px-6 py-2 flex items-center space-x-5 text-xs font-medium border-b border-gray-800 overflow-x-auto select-none">
        <span 
          onClick={() => { setManualSearchResults(null); setCopilotData(null); setSituation(''); setManualQuery(''); }} 
          className="text-[#febd69] font-bold cursor-pointer flex items-center gap-1"
        >
          <Grid size={12}/> All Departments
        </span>
        <span 
          onClick={() => handleManualSearch(null, 'laptop')} 
          className="hover:underline cursor-pointer"
        >
          Laptops & Electronics
        </span>
        <span 
          onClick={() => handleManualSearch(null, 'diaper')} 
          className="hover:underline cursor-pointer"
        >
          Baby Care & Needs
        </span>
        <span 
          onClick={() => handleManualSearch(null, 'tv')} 
          className="hover:underline cursor-pointer"
        >
          Smart TVs & Displays
        </span>
      </nav>

      {/* 🎭 MULTI-USER SIMULATION MODAL OVERLAY */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn select-none">
          <div className="bg-[#121620] border border-gray-850 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#1A1F2C] p-4 flex items-center justify-between border-b border-gray-800">
              <div>
                <h3 className="font-bold text-sm text-white tracking-wide">Select User Simulation Profile</h3>
                <p className="text-[11px] text-gray-400">Loads targeted behavioral logs & purchase loops</p>
              </div>
              <button onClick={() => setIsLoginModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18}/></button>
            </div>

            <div className="p-4 space-y-2.5">
              {Object.entries(availableProfiles).map(([key, profile]) => (
                <div 
                  key={key}
                  onClick={() => { loginMockUser(key); setIsDropdownOpen(false); }}
                  className="bg-[#161B26] border border-gray-800 hover:border-gray-700 rounded-lg p-3.5 flex gap-3.5 items-center cursor-pointer transition-all hover:bg-[#1c2230]"
                >
                  <div 
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0"
                    style={{ backgroundColor: profile.avatar_color }}
                  >
                    {profile.name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-xs font-bold text-white truncate">{profile.name}</h4>
                      <span className="text-[9px] font-mono text-[#FF9900] bg-gray-900 border px-1.5 py-0.5 rounded-sm uppercase tracking-wide shrink-0">
                        {key}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 font-medium mt-0.5">{profile.role}</p>
                    <p className="text-[10px] text-gray-500 font-light mt-1 italic">"{profile.buying_habits}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}