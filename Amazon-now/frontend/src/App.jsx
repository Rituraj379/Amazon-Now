import React, { useState, useEffect, useContext } from 'react';
import { 
  ShoppingCart, Sparkles, AlertTriangle, ArrowRight, HelpCircle, 
  User, Search, X, Plus, Minus, Trash2, CheckCircle2, ShoppingBag,
  Star, Grid, ArrowRightLeft, RefreshCw, Loader2, Info
} from 'lucide-react';
import { sendCopilotMessage } from './services/api';
import Navbar from "./components/Navbar/Navbar";
import { AuthContext, AuthProvider } from './context/AuthContext';
// 🔌 CLEAN SEPARATION: Load the synchronized database mappings cleanly
import { PRODUCT_CATALOG, RAW_DATABASE_PRODUCTS } from "./services/catalog";

export function App() {
  const { user } = useContext(AuthContext);
  const [situation, setSituation] = useState('');
  const [budget, setBudget] = useState('');
  const [manualQuery, setManualQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copilotData, setCopilotData] = useState(null);
  const [selectedCartOption, setSelectedCartOption] = useState(null);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [manualSearchResults, setManualSearchResults] = useState(null);

  const [comparedProductIds, setComparedProductIds] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [automaticSearchComparisons, setAutomaticSearchComparisons] = useState([]);

  // Telemetry status message list tracking active concurrent pipeline threads
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const timers = [
      setTimeout(() => setLoadingStep(1), 1200), // Dissecting Intent
      setTimeout(() => setLoadingStep(2), 3100), // Querying Neon DB
      setTimeout(() => setLoadingStep(3), 5400), // Concurrency hub processing
      setTimeout(() => setLoadingStep(4), 7800), // Marshaling JSON Schema maps
    ];
    return () => timers.forEach(clearTimeout);
  }, [loading]);

  const calculateCartOptionPrice = (option) => {
    if (!option || !option.items || option.items.length === 0) return 0;
    return option.items.reduce((sum, item) => {
      const info = PRODUCT_CATALOG[item.product_id] || { price: 0 };
      return sum + (info.price * item.qty);
    }, 0);
  };

  useEffect(() => {
    if (selectedCartOption?.items) {
      const uniqueIds = [];
      selectedCartOption.items.forEach(item => {
        if (PRODUCT_CATALOG[item.product_id]) {
          uniqueIds.push(item.product_id);
          const altId = PRODUCT_CATALOG[item.product_id].alternative;
          if (altId && PRODUCT_CATALOG[altId] && uniqueIds.length < 4) {
            uniqueIds.push(altId);
          }
        }
      });
      setComparedProductIds(uniqueIds.slice(0, 4));
    }
  }, [selectedCartOption]);

  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!situation.trim()) return;

    setLoading(true);
    setLoadingStep(0);
    setError(null);
    setCopilotData(null);
    setSelectedCartOption(null);
    setManualSearchResults(null);
    setComparedProductIds([]);
    setAutomaticSearchComparisons([]);

    try {
      const numericBudget = budget ? parseFloat(budget) : null;
      const data = await sendCopilotMessage(situation, numericBudget);
      setCopilotData(data);
      
      // Auto-assign first valid option only if transactions returned successfully
      if (data.success && data.cart_options?.length > 0) {
        const firstValid = data.cart_options.find(opt => opt.items && opt.items.length > 0);
        if (firstValid) setSelectedCartOption(firstValid);
      }
    } catch (err) {
      console.error("Pipeline breakdown tracking context loops:", err);
      setError('Could not compile dynamic options. Please clear constraints and run again.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSearch = (e, queryOverride = null) => {
    if (e) e.preventDefault();
    const activeSearchTerm = queryOverride || manualQuery;

    if (!activeSearchTerm || !activeSearchTerm.trim()) {
      setManualSearchResults(null);
      setAutomaticSearchComparisons([]);
      return;
    }

    if (queryOverride) {
      setManualQuery(queryOverride);
    }

    setCopilotData(null);
    const query = activeSearchTerm.toLowerCase();
    
    const filtered = Object.entries(PRODUCT_CATALOG)
      .filter(([id, data]) => id.includes(query) || data.name.toLowerCase().includes(query) || data.specs.toLowerCase().includes(query))
      .map(([id, data]) => ({ id, ...data }));

    setManualSearchResults(filtered);

    const autoPool = [];
    if (query.includes('laptop') || query.includes('work') || query.includes('office')) {
      autoPool.push('prod_hp_laptop', 'prod_lenovo_laptop', 'prod_samsung_monitor', 'prod_hp_keyboard');
    } else if (query.includes('diaper') || query.includes('baby') || query.includes('care')) {
      autoPool.push('prod_pampers_diapers', 'prod_mamypoko_pants', 'prod_himalaya_wipes', 'prod_johnsons_lotion');
    } else if (query.includes('tv') || query.includes('screen') || query.includes('monitor')) {
      autoPool.push('prod_samsung_monitor', 'prod_lg_ultrawide_monitor');
    } else if (query.includes('pasta') || query.includes('oil') || query.includes('grocery') || query.includes('sauce')) {
      autoPool.push('prod_barilla_pasta', 'prod_heinz_pasta_sauce', 'prod_borges_olive_oil', 'prod_disano_pasta');
    }
    
    const truncatedPool = autoPool.slice(0, 4);
    setAutomaticSearchComparisons(truncatedPool);
    setComparedProductIds(truncatedPool);
  };

  const addToCart = (productId, event = null) => {
    if (event) event.stopPropagation();
    setCart(prevCart => {
      const match = prevCart.find(item => item.id === productId);
      if (match) {
        return prevCart.map(item => item.id === productId ? { ...item, qty: item.qty + 1 } : item);
      } else {
        const info = PRODUCT_CATALOG[productId] || { name: productId, price: 0, img: "" };
        return [...prevCart, { id: productId, name: info.name, price: info.price, img: info.img, qty: 1 }];
      }
    });
  };

  const addDirectPackageToCart = (itemsArray, event) => {
    if (event) event.stopPropagation();
    if (!itemsArray || itemsArray.length === 0) return;
    
    itemsArray.forEach(item => {
      setCart(prevCart => {
        const targetId = item.product_id || item.id;
        const match = prevCart.find(cItem => cItem.id === targetId);
        if (match) {
          return prevCart.map(cItem => cItem.id === targetId ? { ...cItem, qty: cItem.qty + item.qty } : cItem);
        } else {
          const info = PRODUCT_CATALOG[targetId] || { name: targetId, price: 0, img: "" };
          return [...prevCart, { id: targetId, name: info.name, price: info.price, img: info.img, qty: item.qty }];
        }
      });
    });
    setIsCartOpen(true);
  };

  const addEntireOptionToCart = (option, event) => {
    event.stopPropagation();
    if (!option || !option.items) return;
    option.items.forEach(item => {
      setCart(prevCart => {
        const match = prevCart.find(cItem => cItem.id === item.product_id);
        if (match) {
          return prevCart.map(cItem => cItem.id === item.product_id ? { ...cItem, qty: cItem.qty + item.qty } : cItem);
        } else {
          const info = PRODUCT_CATALOG[item.product_id] || { name: item.product_id, price: 0, img: "" };
          return [...prevCart, { id: item.product_id, name: info.name, price: info.price, img: info.img, qty: item.qty }];
        }
      });
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (productId, delta) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.id === productId) {
        const q = item.qty + delta;
        return q > 0 ? { ...item, qty: q } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const handleSwapProduct = (oldId, newId) => {
    if (!selectedCartOption || !copilotData) return;
    const updatedItems = selectedCartOption.items.map(item => {
      if (item.product_id === oldId) {
        return { ...item, product_id: newId };
      }
      return item;
    });
    const updatedOption = { ...selectedCartOption, items: updatedItems };
    setSelectedCartOption(updatedOption);
    setCopilotData(prevData => {
      if (!prevData || !prevData.cart_options) return prevData;
      const newOptions = prevData.cart_options.map(opt => {
        if (opt.option_name === selectedCartOption.option_name) {
          return updatedOption;
        }
        return opt;
      });
      return { ...prevData, cart_options: newOptions };
    });
    setIsCompareModalOpen(false);
  };

  const handleToggleCompare = (productId, event) => {
    event.stopPropagation();
    setComparedProductIds(prev => {
      if (prev.includes(productId)) return prev.filter(id => id !== productId);
      if (prev.length >= 4) return prev;
      return [...prev, productId];
    });
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-[#EAEDED] relative pb-16">
      <Navbar 
        manualQuery={manualQuery}
        setManualQuery={setManualQuery}
        handleManualSearch={handleManualSearch}
        cart={cart}
        setIsCartOpen={setIsCartOpen}
        setManualSearchResults={setManualSearchResults}
        setCopilotData={setCopilotData}
        setSituation={setSituation}
      />  

      {/* --- MAIN STRUCTURE --- */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6">
        
        {/* LEFT WORKSPACE CONTROL CONTROL PANEL */}
        <section className="w-full lg:w-[350px] bg-white rounded-lg shadow-sm border p-5 flex flex-col shrink-0 h-fit">
          <h2 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2 border-b pb-2">
            <ShoppingBag className="text-[#f3a847]" size={18}/> Smart Shopping Assistant
          </h2>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">Enter your requirements to configure multi-item combinations with matched direct brand upgrades instantly.</p>

          <form onSubmit={handleSearchSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1 uppercase">What are you shopping for?</label>
              <textarea value={situation} onChange={(e) => setSituation(e.target.value)} placeholder="e.g. Sourcing premium ingredients to make real Italian pasta..." rows={4} className="w-full text-sm border rounded p-2.5 focus:border-[#f3a847] shadow-inner focus:outline-none" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1 uppercase">Max Budget Limit (INR)</label>
              <div className="relative">
                <span className="absolute left-3 top-1.5 text-gray-400 text-sm">₹</span>
                <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="No Limit" className="w-full text-sm border rounded py-1.5 pl-7 pr-3 focus:border-[#f3a847] focus:outline-none" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 bg-gradient-to-b from-[#f7dfa5] to-[#f0c14b] border border-[#a88734] text-gray-900 font-bold text-xs rounded uppercase shadow transition flex items-center justify-center gap-2">
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? "Preparing Solutions..." : "Find My Shopping Items"}
            </button>
          </form>
        </section>

        {/* RIGHT DISPLAY VIEW ARENA */}
        <section className="flex-1 flex flex-col gap-6 min-w-0">
          
          {/* --- ⏳ 1. SKELETON LOADER TELEMETRY DASHBOARD WHILE THINKING --- */}
          {loading && (
            <div className="bg-white rounded-lg border p-6 space-y-6 animate-pulse shadow-xs">
              <div className="flex items-center gap-3 border-b pb-4">
                <Loader2 className="text-[#f3a847] animate-spin shrink-0" size={22} />
                <div>
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Amazon Now is getting your products ready</h3>
                  <div className="flex items-center gap-4 text-[11px] text-gray-400 mt-1 font-mono">
                    <span className={loadingStep >= 0 ? "text-amber-600 font-bold" : ""}>● Understanding your need</span>
                    <span className={loadingStep >= 1 ? "text-amber-600 font-bold" : ""}>➔ Checking Inventory</span>
                    <span className={loadingStep >= 2 ? "text-amber-600 font-bold" : ""}>➔ Curating your products</span>
                    <span className={loadingStep >= 3 ? "text-amber-600 font-bold" : ""}>➔ Building your options</span>
                  </div>
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="border rounded-xl p-5 space-y-4">
                  <div className="h-5 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 bg-gray-300 rounded w-1/3" />
                  <div className="space-y-2 pt-2">
                    <div className="h-10 bg-gray-100 rounded" />
                    <div className="h-10 bg-gray-100 rounded" />
                  </div>
                </div>
                <div className="border rounded-xl p-5 space-y-4">
                  <div className="h-5 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 bg-gray-300 rounded w-1/3" />
                  <div className="space-y-2 pt-2">
                    <div className="h-10 bg-gray-100 rounded" />
                    <div className="h-10 bg-gray-100 rounded" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- 🛑 2. SECURE ZERO-STATE ERROR SCREEN LOCK --- */}
          {copilotData && copilotData.success === false && (
            <div className="bg-white rounded-lg border border-red-200 p-8 text-center space-y-4 animate-fadeIn shadow-xs">
              <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <AlertTriangle size={24} />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h4 className="font-bold text-gray-900 text-base"> We are Sorry , Not Found</h4>
                <p className="text-xs text-gray-400 leading-relaxed">"{copilotData.agent_analysis || 'The request does not map to any matching categories inside our active cloud inventory registers.'}"</p>
              </div>
              <button onClick={() => { setCopilotData(null); setSituation(''); }} className="px-4 py-1.5 border rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 bg-white shadow-2xs">Clear Search Terms</button>
            </div>
          )}

          {/* --- 📦 3. LIVE MULTI-AGENT SOLUTION RESULTS GRID PANEL --- */}
          {copilotData && copilotData.success !== false && !manualSearchResults && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Strategic Insights Header Card */}
              <div className="bg-white p-5 rounded-lg border border-orange-200 bg-gradient-to-r from-amber-50/20 to-white flex flex-col md:flex-row justify-between gap-4 items-start md:items-center shadow-xs">
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles size={15} className="text-amber-500 fill-amber-500" /> Multi-Brand Upgrade Hub Active
                  </h3>
                  <p className="text-xs text-gray-500 max-w-2xl leading-relaxed">{copilotData.agent_analysis}</p>
                </div>
                <button onClick={() => setIsCompareModalOpen(true)} className="px-4 py-2 bg-gradient-to-b from-[#f7dfa5] to-[#f0c14b] text-gray-900 text-xs font-black rounded shadow border border-[#a88734] shrink-0 uppercase tracking-wider">Open Comparison Dashboard</button>
              </div>

              {/* Core 3-Cart Alternative Display Deck */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                {copilotData.cart_options?.map((option, oIdx) => {
                  const totalPrice = calculateCartOptionPrice(option);
                  const hasItems = option.items && option.items.length > 0;
                  const isSelected = selectedCartOption?.option_name === option.option_name;

                  return (
                    <div key={oIdx} onClick={() => hasItems && setSelectedCartOption(option)} className={`bg-white rounded-lg border p-5 flex flex-col justify-between cursor-pointer transition relative ${isSelected ? 'ring-2 ring-[#f3a847] shadow-md border-transparent' : 'border-gray-200 hover:border-gray-300'}`}>
                      {isSelected && <span className="absolute -top-2 left-4 bg-[#f3a847] text-[#131921] font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded shadow-xs">Active Layout Focus</span>}
                      <div>
                        <h4 className="font-bold text-xs text-amber-800 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded w-fit">{option.option_name}</h4>
                        <p className="text-2xl font-black text-gray-900 mt-2">₹{totalPrice.toLocaleString('en-IN')}</p>
                        <p className="text-[11px] text-gray-400 mt-2 leading-relaxed font-light italic">"{option.highlights}"</p>
                      </div>

                      {hasItems && (
                        <div className="mt-4 border-t pt-3 space-y-4">
                          <div className="space-y-2">
                            {option.items.map((item, iIdx) => {
                              const prod = PRODUCT_CATALOG[item.product_id] || { name: item.product_id, img: "", price: 0 };
                              return (
                                <div key={iIdx} className="flex gap-3 items-center text-xs text-gray-600 bg-gray-50/60 p-2 rounded border border-gray-100">
                                  {prod.img && <img src={prod.img} className="w-10 h-10 object-contain rounded border bg-white shrink-0" />}
                                  <div className="min-w-0 flex-1">
                                    <span className="truncate block font-bold text-gray-900 leading-tight">{prod.name}</span>
                                    <span className="text-[10px] text-gray-400 block mt-0.5">Qty: <b className="text-gray-700 bg-gray-100 px-1.5 border rounded font-mono font-bold">{item.qty}</b></span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <button onClick={(e) => addEntireOptionToCart(option, e)} className="w-full py-2 bg-[#f3a847] hover:bg-[#e49635] text-gray-900 font-bold text-xs rounded border border-[#a88734] shadow transition uppercase tracking-wide">Add Bundle to Cart</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Cross-Brand Trade-off Analysis Block */}
              {copilotData.comparison_matrix?.dimensions && Object.keys(copilotData.comparison_matrix.dimensions).length > 0 && (
                <div className="bg-white border rounded-lg p-5 space-y-3 shadow-2xs">
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-1.5 flex items-center gap-1.5">
                    <Info size={13} className="text-gray-400"/> Smart Bundle Insights
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(copilotData.comparison_matrix.dimensions).map(([dimensionKey, analysisText]) => (
                      <div key={dimensionKey} className="text-xs leading-relaxed">
                        <b className="text-gray-900 font-bold block mb-0.5 uppercase tracking-wide text-[10px]">{dimensionKey}:</b>
                        <p className="text-gray-500 font-light pl-2 border-l-2 border-gray-100">{analysisText}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynamic Companion Upsells Section */}
              {copilotData.recommended_upsells && copilotData.recommended_upsells.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest block">🛡️ Recommended Protection & Accessories Addons</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {copilotData.recommended_upsells.map((upsell, upIdx) => {
                      const prodInfo = PRODUCT_CATALOG[upsell.product_id];
                      if (!prodInfo) return null;

                      return (
                        <div key={upIdx} className="bg-white border rounded-xl p-4 flex gap-4 shadow-2xs items-center justify-between">
                          <div className="flex gap-3 items-center min-w-0">
                            {prodInfo.img && <img src={prodInfo.img} className="w-14 h-14 object-contain rounded border bg-white shrink-0" />}
                            <div className="min-w-0">
                              <h5 className="font-bold text-xs text-gray-900 truncate">{prodInfo.name}</h5>
                              <p className="text-[11px] text-gray-400 font-light mt-0.5 leading-tight">"{upsell.reason}"</p>
                              <span className="text-xs font-black text-gray-900 block mt-1">₹{prodInfo.price.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                          <button onClick={(e) => addToCart(upsell.product_id, e)} className="px-3 py-1.5 bg-[#f0c14b] border border-[#a88734] font-bold text-[10px] text-gray-900 rounded shrink-0 shadow-2xs hover:bg-[#e49635] uppercase transition">Add Component</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STANDALONE VOLUME KEYWORD GRID DECK VIEW */}
          {manualSearchResults && (
            <div className="flex flex-col gap-4 animate-fadeIn">
              {automaticSearchComparisons.length > 0 && (
                <div className="bg-white border border-blue-200 rounded-lg p-4 bg-gradient-to-r from-blue-50/10 to-white shadow-xs">
                  <div className="flex justify-between items-center border-b pb-2 mb-3">
                    <h4 className="text-xs font-bold text-blue-900 uppercase tracking-widest flex items-center gap-1.5">📊 Automated Rival Department Evaluation Matrix</h4>
                    <button onClick={() => setIsCompareModalOpen(true)} className="text-[11px] font-bold text-blue-600 hover:underline">Compare These Side-by-Side →</button>
                  </div>
                  <div className="flex gap-4 overflow-x-auto py-1">
                    {automaticSearchComparisons.map(id => (
                      <div key={id} className="flex items-center gap-2 bg-white border rounded p-2 text-xs shrink-0 shadow-2xs">
                        {PRODUCT_CATALOG[id]?.img && <img src={PRODUCT_CATALOG[id].img} className="w-7 h-7 object-contain" />}
                        <div>
                          <p className="font-bold text-gray-900 truncate max-w-[150px]">{PRODUCT_CATALOG[id]?.name}</p>
                          <p className="font-black text-gray-600 mt-0.5">₹{PRODUCT_CATALOG[id]?.price.toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {manualSearchResults.map(product => {
                  const isCompared = comparedProductIds.includes(product.id);
                  return (
                    <div key={product.id} className="bg-white border rounded-lg shadow-sm overflow-hidden flex flex-col justify-between group">
                      <div className="p-4 relative flex justify-center items-center h-48 border-b bg-white">
                        <img src={product.img} alt="" className="max-h-full max-w-full object-contain" />
                        <div className="absolute top-3 right-3 bg-white/90 border rounded px-2 py-0.5 shadow-2xs flex items-center space-x-1 cursor-pointer" onClick={(e) => handleToggleCompare(product.id, e)}>
                          <input type="checkbox" checked={isCompared} onChange={() => {}} className="text-[#f3a847] focus:ring-[#f3a847] h-3 w-3 cursor-pointer" />
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Compare</span>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3 bg-white">
                        <div>
                          <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-relaxed">{product.name}</h4>
                          <div className="flex items-center space-x-1 pt-1">
                            <div className="flex text-amber-500"><Star size={11} fill="currentColor"/> <span className="text-[11px] font-bold ml-0.5 text-gray-700">{product.rating}</span></div>
                            <span className="text-[11px] text-gray-400">({product.reviews})</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t space-y-2">
                          <p className="text-xl font-black text-gray-900">₹{product.price.toLocaleString('en-IN')}</p>
                          <p className="text-[10px] text-emerald-700 flex items-center font-medium">🚚 Delivered by {product.delivery}</p>
                          <button onClick={(e) => addToCart(product.id, e)} className="w-full py-2 bg-gradient-to-b from-[#f7dfa5] to-[#f0c14b] text-gray-900 font-bold text-xs rounded border border-orange-300 shadow shadow-inner">Add to Cart</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---🌟 PRODUCTION HOME SHOWCASE COMPONENT (DEFAULT STATE VIEW) --- */}
          {!copilotData && !loading && !manualSearchResults && (() => {
      let shelfHeadline = "Trending Deals in Kanpur";
            let activePersonalizedBundles = [];

            if (user) {
              shelfHeadline = `Recommended For ${user.name}`;

              // 🍝 1. Culinary Specialist Cohort (Ayush Garg Persona)
              if (user.recent_searches?.includes('pasta') || user.role?.includes('Culinary')) {
                const rawItems = [
                  { product_id: "prod_barilla_pasta", qty: 2 }, 
                  { product_id: "prod_heinz_pasta_sauce", qty: 1 }, 
                  { product_id: "prod_borges_olive_oil", qty: 1 }
                ];
                
                const liveTotalPrice = rawItems.reduce((sum, item) => {
                  return sum + ((PRODUCT_CATALOG[item.product_id]?.price || 0) * item.qty);
                }, 0);

                activePersonalizedBundles = [
                  {
                    title: "Pasta Dinner Combo Pack",
                    price: `₹${liveTotalPrice.toLocaleString('en-IN')}`,
                    tag: "Suggested Setup",
                    desc: "A complete cooking bundle containing pasta, marinara sauce, and extra virgin olive oil.",
                    prompt: "Configure a complete pasta cooking bundle with essential ingredients and sauce pairings.",
                    items: rawItems
                  }
                ];
              }
              // 🖥️ 2. Systems Engineer Cohort (Rituraj Singh Persona)
              else if (user.recent_searches?.includes('laptop') || user.role?.includes('Engineer')) {
                const hasLaptop = user.recent_orders?.includes('prod_hp_laptop');
                
                const rawItems = hasLaptop 
                  ? [{ product_id: "prod_hp_keyboard", qty: 1 }, { product_id: "prod_apple_mouse", qty: 1 }]
                  : [{ product_id: "prod_hp_laptop", qty: 1 }, { product_id: "prod_samsung_monitor", qty: 1 }, { product_id: "prod_hp_keyboard", qty: 1 }];

                const liveTotalPrice = rawItems.reduce((sum, item) => {
                  return sum + ((PRODUCT_CATALOG[item.product_id]?.price || 0) * item.qty);
                }, 0);

                activePersonalizedBundles = [
                  {
                    title: hasLaptop ? "Desktop Ergonomics Accessories Combo" : "Complete Laptop Workspace Setup",
                    price: `₹${liveTotalPrice.toLocaleString('en-IN')}`,
                    tag: "Frequently Bought Together",
                    desc: "Complementary desktop peripherals including a typing keyboard and an ergonomic mouse.",
                    prompt: "I need mechanical keyboards and mouse options to pair alongside my laptop configuration.",
                    items: rawItems
                  }
                ];
              }
              // 💼 3. Executive Board Corporate Cohort (Jeff Bezos Persona)
              else if (user.recent_searches?.includes('monitor') || user.role?.includes('Director')) {
                const rawItems = [
                  { product_id: "prod_lg_ultrawide_monitor", qty: 1 }, 
                  
                ];

                const liveTotalPrice = rawItems.reduce((sum, item) => {
                  return sum + ((PRODUCT_CATALOG[item.product_id]?.price || 0) * item.qty);
                }, 0);

                activePersonalizedBundles = [
                  {
                    title: "Ultra-Wide Monitor ",
                    price: `₹${liveTotalPrice.toLocaleString('en-IN')}`,
                    tag: "Premium Setup",
                    desc: "A productivity-focused hardware combination featuring an ultrawide desktop monitor and a high-precision mouse.",
                    prompt: "Sourcing a desktop office monitor configuration featuring wide screens and a precision mouse.",
                    items: rawItems
                  }
                ];
              }
              // 🍼 4. Childcare & Family Essentials Cohort (Ananya Sharma Persona)
              else if (user.recent_searches?.includes('diapers') || user.role?.includes('Parent')) {
                const rawItems = [
                  { product_id: "prod_pampers_diapers", qty: 1 }, 
                  { product_id: "prod_mamypoko_pants", qty: 1 }, 
                  { product_id: "prod_himalaya_wipes", qty: 1 }
                ];

                const liveTotalPrice = rawItems.reduce((sum, item) => {
                  return sum + ((PRODUCT_CATALOG[item.product_id]?.price || 0) * item.qty);
                }, 0);

                activePersonalizedBundles = [
                  {
                    title: "Infant Care Restock Pack",
                    price: `₹${liveTotalPrice.toLocaleString('en-IN')}`,
                    tag: "Essential Package",
                    desc: "A convenient combination pack combining primary absorbency diaper selections and gentle wet wipes.",
                    prompt: "I need to compile an essential bundle of baby diaper supplies and skin-safe wipes.",
                    items: rawItems
                  }
                ];
              }
            } else {
              // 🌍 Global Cold-Start Baseline Default
              const rawItems = [
                { product_id: "prod_hp_laptop", qty: 1 }, 
                { product_id: "prod_hp_keyboard", qty: 1 }
              ];

              const liveTotalPrice = rawItems.reduce((sum, item) => {
                return sum + ((PRODUCT_CATALOG[item.product_id]?.price || 0) * item.qty);
              }, 0);

              activePersonalizedBundles = [
                {
                  title: "Essential Laptop Station Bundle",
                  price: `₹${liveTotalPrice.toLocaleString('en-IN')}`,
                  tag: "Top Choice",
                  desc: "Our standard entry-level computer configuration compiling a core laptop device and an external typing keyboard.",
                  prompt: "Sourcing a clean entry-level developer workflow workspace configuration pack.",
                  items: rawItems
                }
              ];
            }
            

            return (
              <div className="space-y-6 animate-fadeIn w-full">
                <div className="space-y-3">
                  <h3 className="text-xs font-black text-amber-800 uppercase tracking-wider flex items-center gap-1.5 bg-amber-50/60 border border-amber-200/40 p-2.5 rounded-lg w-fit">
                    <Sparkles size={14} className="text-amber-500 fill-amber-500"/> {shelfHeadline}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activePersonalizedBundles.map((bundle, idx) => (
                      <div key={idx} className="bg-white border rounded-xl p-5 flex flex-col justify-between hover:shadow-md transition-shadow group relative overflow-hidden text-left">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="text-[9px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded shadow-2xs">
                              {bundle.tag}
                            </span>
                            <span className="font-black text-sm text-gray-900">{bundle.price}</span>
                          </div>
                          <h4 className="font-bold text-sm text-gray-900 mt-3 group-hover:text-[#e49635] tracking-tight transition-colors">
                            {bundle.title}
                          </h4>
                          <p className="text-xs text-gray-400 font-light mt-1 leading-relaxed">
                            {bundle.desc}
                          </p>

                          {/* 📦 Included Pack Components Inline Breakdown List */}
                          {bundle.items && bundle.items.length > 0 && (
                            <div className="mt-4 bg-gray-50/60 border border-gray-100 rounded-lg p-2.5 space-y-1.5">
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Included Components:</p>
                              {bundle.items.map((item, iIdx) => {
                                const targetId = item.product_id || item.id;
                                const catalogItem = PRODUCT_CATALOG[targetId] || { name: targetId };
                                return (
                                  <div key={iIdx} className="text-xs flex items-center justify-between text-gray-600 gap-4">
                                    <span className="truncate font-medium text-gray-800">• {catalogItem.name}</span>
                                    <span className="text-[10px] text-gray-400 font-mono shrink-0">Qty: <b className="text-gray-600 font-bold">{item.qty}</b></span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-4">
                          <button 
                            onClick={() => setSituation(bundle.prompt)}
                            className="text-[11px] font-bold text-blue-600 hover:underline bg-transparent border-none p-0 cursor-pointer"
                          >
                            Customize with Copilot &rarr;
                          </button>
                          <button 
                            onClick={(e) => addDirectPackageToCart(bundle.items, e)}
                            className="px-3 py-1.5 bg-[#f3a847] hover:bg-[#e49635] text-gray-900 font-bold text-[11px] rounded border border-[#a88734] shadow-xs transition cursor-pointer"
                          >
                            ⚡ One-Click Pack Buy
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest block border-b pb-1.5">Trending In Your Region</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {RAW_DATABASE_PRODUCTS.map((product) => (
                      <div key={product._id} className="bg-white border rounded-lg shadow-2xs overflow-hidden flex flex-col justify-between group">
                        <div className="p-3 flex justify-center items-center h-40 bg-white border-b">
                          <img src={product.image} alt="" className="max-h-full max-w-full object-contain group-hover:scale-102 transition-transform duration-200" />
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">{product.name}</h4>
                            <p className="text-[11px] text-gray-400 font-light line-clamp-2 mt-1">{product.description}</p>
                            
                            <div className="mt-3 space-y-1 bg-gray-50 p-2 rounded border border-gray-100/60">
                              {product.highlights?.slice(0, 3).map((item, hIdx) => (
                                <div key={hIdx} className="text-[10px] text-gray-500 flex justify-between">
                                  <span className="font-medium text-gray-400">{item.label}:</span>
                                  <span className="text-gray-700 font-semibold">{item.value}</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center space-x-1 mt-3 pt-2 border-t border-gray-50">
                              <div className="flex text-amber-500"><Star size={11} fill="currentColor"/> <span className="text-[11px] font-bold ml-0.5 text-gray-700">{product.rating}</span></div>
                              <span className="text-[11px] text-gray-400">({product.numRev})</span>
                              {product.stock <= 5 && product.stock > 0 ? (
                                <span className="text-[10px] text-red-600 bg-red-50 font-bold px-1.5 py-0.5 rounded ml-auto">Only {product.stock} left!</span>
                              ) : product.stock === 0 ? (
                                <span className="text-[10px] text-gray-400 bg-gray-100 font-bold px-1.5 py-0.5 rounded ml-auto">Out of Stock</span>
                              ) : (
                                <span className="text-[10px] text-emerald-700 bg-emerald-50 font-medium px-1.5 py-0.5 rounded ml-auto">In Stock</span>
                              )}
                            </div>
                          </div>
                          <div className="pt-2 border-t">
                            <p className="text-lg font-black text-gray-900">₹{product.price.toLocaleString('en-IN')}</p>
                            <button 
                              onClick={(e) => addToCart(product._id, e)} 
                              disabled={product.stock === 0}
                              className={`w-full mt-2 py-1.5 font-bold text-xs rounded border border-orange-300 shadow-sm transition ${product.stock === 0 ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' : 'bg-gradient-to-b from-[#f7dfa5] to-[#f0c14b] text-gray-900 cursor-pointer'}`}
                            >
                              {product.stock === 0 ? "Unavailable" : "Add to Cart"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </section>
      </main>

      {/* --- PINNED FLOATING COMPARISON NAVIGATOR BAR --- */}
      {comparedProductIds.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#232f3e] text-white py-3 px-6 shadow-2xl z-40 border-t-2 border-[#f3a847] flex items-center justify-between gap-4 animate-slideUp">
          <div className="flex items-center space-x-4 overflow-x-auto py-0.5">
            <span className="text-xs font-bold text-[#febd69] uppercase tracking-wider flex items-center gap-1 shrink-0"><ArrowRightLeft size={13}/> Active Matrix Pool ({comparedProductIds.length}/4):</span>
            <div className="flex items-center space-x-2">
              {comparedProductIds.map(id => (
                <div key={id} className="bg-[#131921] text-xs px-2 py-1 rounded border border-gray-700 flex items-center space-x-1.5 shrink-0 max-w-[150px]">
                  {PRODUCT_CATALOG[id]?.img && <img src={PRODUCT_CATALOG[id].img} className="w-5 h-5 object-contain" />}
                  <span className="truncate text-gray-300 text-[11px]">{PRODUCT_CATALOG[id]?.name || id}</span>
                  <button onClick={(e) => handleToggleCompare(id, e)} className="text-gray-500 hover:text-white"><X size={12}/></button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex space-x-3 shrink-0">
            <button onClick={() => setComparedProductIds([])} className="text-xs text-gray-400 hover:text-white uppercase font-bold tracking-wider px-2">Reset</button>
            <button onClick={() => setIsCompareModalOpen(true)} className="bg-[#f3a847] hover:bg-[#e49635] text-gray-900 font-bold text-xs px-5 py-2 rounded uppercase border-none shadow transition">Compare Specs Matrix</button>
          </div>
        </div>
      )}

      {/* --- PREMIUM SIDE-BY-SIDE MATRIX OVERLAY WITH ITEM-LEVEL SWAPPING --- */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden max-h-[85vh] flex flex-col justify-between border">
            <div className="bg-[#131921] text-white p-4 flex items-center justify-between border-b border-gray-800">
              <h3 className="font-bold text-base tracking-wide flex items-center gap-2">⚖️ Premium Side-by-Side Alternative Evaluations Matrix</h3>
              <button onClick={() => setIsCompareModalOpen(false)} className="text-gray-400 hover:text-white p-1"><X size={20}/></button>
            </div>

            <div className="overflow-y-auto p-6 bg-gray-50 flex-1">
              <div className="bg-white rounded-lg border overflow-x-auto shadow-2xs">
                <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-gray-100 border-b text-gray-500 font-black uppercase tracking-wider">
                      <th className="p-4 w-[200px] bg-gray-50 border-r">Specification Metrics</th>
                      {comparedProductIds.map(id => (
                        <th key={id} className="p-4 text-center border-r last:border-none min-w-[150px]">
                          <div className="flex flex-col items-center space-y-1.5">
                            {PRODUCT_CATALOG[id]?.img && <img src={PRODUCT_CATALOG[id].img} className="w-14 h-14 object-contain" />}
                            <span className="text-gray-900 font-bold block max-w-[130px] truncate text-center leading-tight">{PRODUCT_CATALOG[id]?.name}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y font-normal text-gray-600 bg-white">
                    <tr className="hover:bg-gray-50/50">
                      <td className="p-4 font-bold text-gray-900 bg-gray-50 border-r">Rupee Price Value</td>
                      {comparedProductIds.map(id => (
                        <td key={id} className="p-4 text-center font-black text-gray-900 text-sm border-r last:border-none">₹{PRODUCT_CATALOG[id]?.price.toLocaleString('en-IN')}</td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50/50">
                      <td className="p-4 font-bold text-gray-900 bg-gray-50 border-r">Customer Star Index</td>
                      {comparedProductIds.map(id => (
                        <td key={id} className="p-4 text-center border-r last:border-none">
                          <div className="flex items-center justify-center space-x-0.5 text-amber-500 font-bold"><Star size={11} fill="currentColor"/> <span>{PRODUCT_CATALOG[id]?.rating}</span></div>
                        </td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50/50">
                      <td className="p-4 font-bold text-gray-900 bg-gray-50 border-r">Verified Specifications</td>
                      {comparedProductIds.map(id => (
                        <td key={id} className="p-4 text-center text-gray-500 leading-normal border-r last:border-none font-light italic px-3">"{PRODUCT_CATALOG[id]?.specs || 'Standard verified department stock specifications.'}"</td>
                      ))}
                    </tr>
                    <tr className="bg-gray-50/50">
                      <td className="p-4 font-bold text-gray-900 bg-gray-50 border-r border-t">Context Action Panel</td>
                      {comparedProductIds.map(id => {
                        const targetCategory = PRODUCT_CATALOG[id]?.category;
                        
                        // FIX: Checks if product_id explicitly matches id instead of strict ungrounded mappings
                        const isAlreadySelected = selectedCartOption?.items?.some(item => item.product_id === id);
                        
                        const matchingItemInBundle = selectedCartOption?.items?.find(item => {
                          const catalogItem = PRODUCT_CATALOG[item.product_id];
                          return catalogItem && catalogItem.category === targetCategory && item.product_id !== id;
                        });

                        return (
                          <td key={id} className="p-4 text-center border-r last:border-none">
                            {isAlreadySelected ? (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1.5 border border-emerald-200 rounded-md block w-full">Current Choice</span>
                            ) : matchingItemInBundle ? (
                              <button 
                                onClick={() => handleSwapProduct(matchingItemInBundle.product_id, id)}
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded shadow border-none flex items-center justify-center gap-1 uppercase tracking-wider"
                              >
                                <RefreshCw size={11}/> Swap & Exchange
                              </button>
                            ) : (
                              <button 
                                onClick={() => { addToCart(id); setIsCompareModalOpen(false); }}
                                className="w-full py-2 bg-gradient-to-b from-[#f7dfa5] to-[#f0c14b] text-gray-900 font-bold text-[11px] rounded border border-orange-300 shadow uppercase"
                              >
                                Add item to Cart
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER ROW OVERLAY */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end animate-fadeIn" onClick={() => setIsCartOpen(false)}>
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#131921] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2"><ShoppingCart className="text-[#f3a847]" size={18} /><h3 className="font-bold text-sm tracking-wide">Shopping Cart List ({cart.reduce((s,i)=>s+i.qty,0)})</h3></div>
              <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-white"><X size={20}/></button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F4F6F8]">
              {cart.map(item => (
                <div key={item.id} className="bg-white p-3 rounded-lg border flex items-center gap-3 shadow-2xs">
                  {item.img && <img src={item.img} className="w-12 h-12 object-cover rounded border bg-white shrink-0" />}
                  <div className="min-w-0 flex-1"><h4 className="text-xs font-bold text-gray-900 truncate leading-tight">{item.name}</h4><p className="text-xs font-black text-gray-900 mt-1">₹{(item.price * item.qty).toLocaleString('en-IN')}</p></div>
                  <div className="flex items-center border rounded bg-gray-50 shrink-0 border-gray-300"><button onClick={() => updateCartQty(item.id, -1)} className="p-1 text-gray-500"><Minus size={10} /></button><span className="px-2 text-xs font-bold text-gray-800 text-center">{item.qty}</span><button onClick={() => updateCartQty(item.id, 1)} className="p-1 text-gray-500"><Plus size={10} /></button></div>
                  <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-600 p-1.5"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>

            <div className="p-4 bg-white border-t space-y-3 shadow-xl">
              <div className="flex justify-between items-baseline"><span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Subtotal Balance:</span><span className="text-xl font-black text-gray-900">₹{cart.reduce((s, i) => s + (i.price * i.qty), 0).toLocaleString('en-IN')}</span></div>
              <button disabled={cart.length === 0} onClick={() => {
                const handoff = cart.map(i => ({ id: String(i.id), name: i.name, image: i.img, price: i.price, qty: i.qty, stock: 99 }));
                const encoded = encodeURIComponent(JSON.stringify(handoff));
                window.location.href = `http://localhost:3000/import-cart?cart=${encoded}`;
              }} className="w-full py-2.5 rounded font-bold text-xs tracking-wider uppercase text-center bg-gradient-to-b from-[#f7dfa5] to-[#f0c14b] text-gray-900 border border-orange-300 shadow">Proceed to Checkout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AppWithAuth() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}