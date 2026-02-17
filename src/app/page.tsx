'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, Settings, LayoutDashboard, Home, Download, Moon, Sun, User, X, ChevronDown } from 'lucide-react';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { UploadZone } from '@/components/UploadZone';
import { StatsCard } from '@/components/StatsCard';
import { Toast } from '@/components/Toast';
import { askAI } from '@/lib/ai';
import { cn } from '@/lib/utils';

interface Subscription {
  id: string;
  name: string;
  category: string;
  cost: number;
  billingCycle: "monthly" | "yearly";
  nextRenewal: string;
  cancellationLink?: string;
  emailSource?: string;
  detectedDate: string;
}

const initialSubscriptions: Subscription[] = [
  {
    id: "1",
    name: "Adobe Creative Cloud",
    category: "Design",
    cost: 54.99,
    billingCycle: "monthly",
    nextRenewal: "2024-04-15",
    cancellationLink: "https://account.adobe.com/plans",
    emailSource: "adobe@mail.adobe.com",
    detectedDate: "2024-03-15"
  },
  {
    id: "2",
    name: "Notion Pro",
    category: "Productivity",
    cost: 10,
    billingCycle: "monthly",
    nextRenewal: "2024-04-02",
    cancellationLink: "https://notion.so/settings/billing",
    emailSource: "billing@makenotion.com",
    detectedDate: "2024-03-02"
  },
  {
    id: "3",
    name: "GitHub Copilot",
    category: "Development",
    cost: 10,
    billingCycle: "monthly",
    nextRenewal: "2024-04-10",
    cancellationLink: "https://github.com/settings/billing",
    emailSource: "billing@github.com",
    detectedDate: "2024-03-10"
  },
  {
    id: "4",
    name: "Figma Professional",
    category: "Design",
    cost: 12,
    billingCycle: "monthly",
    nextRenewal: "2024-04-20",
    cancellationLink: "https://figma.com/settings",
    emailSource: "billing@figma.com",
    detectedDate: "2024-03-20"
  },
  {
    id: "5",
    name: "Linear",
    category: "Productivity",
    cost: 8,
    billingCycle: "monthly",
    nextRenewal: "2024-04-05",
    cancellationLink: "https://linear.app/settings/billing",
    emailSource: "billing@linear.app",
    detectedDate: "2024-03-05"
  },
  {
    id: "6",
    name: "Vercel Pro",
    category: "Hosting",
    cost: 20,
    billingCycle: "monthly",
    nextRenewal: "2024-04-12",
    cancellationLink: "https://vercel.com/dashboard/billing",
    emailSource: "billing@vercel.com",
    detectedDate: "2024-03-12"
  },
  {
    id: "7",
    name: "Slack Pro",
    category: "Communication",
    cost: 7.25,
    billingCycle: "monthly",
    nextRenewal: "2024-04-08",
    cancellationLink: "https://slack.com/billing",
    emailSource: "billing@slack.com",
    detectedDate: "2024-03-08"
  },
  {
    id: "8",
    name: "Dropbox Plus",
    category: "Storage",
    cost: 11.99,
    billingCycle: "monthly",
    nextRenewal: "2024-04-25",
    cancellationLink: "https://dropbox.com/billing",
    emailSource: "billing@dropbox.com",
    detectedDate: "2024-03-25"
  },
  {
    id: "9",
    name: "Spotify Premium",
    category: "Entertainment",
    cost: 10.99,
    billingCycle: "monthly",
    nextRenewal: "2024-04-01",
    cancellationLink: "https://spotify.com/account",
    emailSource: "receipts@spotify.com",
    detectedDate: "2024-03-01"
  },
  {
    id: "10",
    name: "AWS Business Support",
    category: "Cloud",
    cost: 29,
    billingCycle: "monthly",
    nextRenewal: "2024-04-18",
    cancellationLink: "https://aws.amazon.com/support",
    emailSource: "billing@aws.amazon.com",
    detectedDate: "2024-03-18"
  },
  {
    id: "11",
    name: "Zoom Pro",
    category: "Communication",
    cost: 14.99,
    billingCycle: "monthly",
    nextRenewal: "2024-04-22",
    cancellationLink: "https://zoom.us/billing",
    emailSource: "billing@zoom.us",
    detectedDate: "2024-03-22"
  },
  {
    id: "12",
    name: "Calendly Pro",
    category: "Scheduling",
    cost: 12,
    billingCycle: "monthly",
    nextRenewal: "2024-04-14",
    cancellationLink: "https://calendly.com/billing",
    emailSource: "billing@calendly.com",
    detectedDate: "2024-03-14"
  }
];

export default function Page() {
  const [activeTab, setActiveTab] = useState<"home" | "dashboard" | "settings">("home");
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "cost" | "name">("date");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [userName, setUserName] = useState("Alex Chen");
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    cost: "",
    category: "",
    billingCycle: "monthly" as "monthly" | "yearly",
    nextRenewal: "",
    cancellationLink: ""
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = localStorage.getItem("subsleuth_subscriptions");
    const savedName = localStorage.getItem("subsleuth_username");
    const savedDark = localStorage.getItem("subsleuth_darkmode");
    
    if (saved) {
      try {
        setSubscriptions(JSON.parse(saved));
      } catch {
        setSubscriptions(initialSubscriptions);
      }
    } else {
      setSubscriptions(initialSubscriptions);
    }
    
    if (savedName) setUserName(savedName);
    if (savedDark !== null) setDarkMode(savedDark === "true");
    
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (subscriptions.length > 0) {
      localStorage.setItem("subsleuth_subscriptions", JSON.stringify(subscriptions));
    }
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem("subsleuth_username", userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("subsleuth_darkmode", darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const filteredSubscriptions = subscriptions
    .filter(sub => 
      sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "cost") return b.cost - a.cost;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return new Date(a.nextRenewal).getTime() - new Date(b.nextRenewal).getTime();
    });

  const totalMonthly = subscriptions.reduce((acc, sub) => {
    return acc + (sub.billingCycle === "yearly" ? sub.cost / 12 : sub.cost);
  }, 0);
  
  const yearlyProjection = totalMonthly * 12;
  const upcomingRenewals = subscriptions.filter(sub => {
    const daysUntil = Math.ceil((new Date(sub.nextRenewal).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30 && daysUntil >= 0;
  }).length;

  const handleDelete = (id: string) => {
    setSubscriptions(prev => prev.filter(sub => sub.id !== id));
    setToast({ message: "Subscription removed", type: "success" });
  };

  const handleFileUpload = async (content: string, filename: string) => {
    setIsProcessingFile(true);
    try {
      const systemPrompt = `You are a receipt parser. Extract subscription details from this email receipt content. Return ONLY a JSON object with these fields: name (service name), cost (number only), billingCycle ("monthly" or "yearly"), category (one of: Design, Productivity, Development, Hosting, Communication, Storage, Entertainment, Cloud, Scheduling, Other), nextRenewal (YYYY-MM-DD format), cancellationLink (URL if found, otherwise empty string). If you cannot determine a field, use reasonable defaults based on the service.`;
      
      const result = await askAI(`Parse this receipt:\n\n${content.substring(0, 3000)}`, systemPrompt);
      
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const newSub: Subscription = {
          id: Date.now().toString(),
          name: parsed.name || "Unknown Service",
          category: parsed.category || "Other",
          cost: parseFloat(parsed.cost) || 0,
          billingCycle: parsed.billingCycle || "monthly",
          nextRenewal: parsed.nextRenewal || new Date().toISOString().split('T')[0],
          cancellationLink: parsed.cancellationLink || "",
          emailSource: filename,
          detectedDate: new Date().toISOString().split('T')[0]
        };
        
        setSubscriptions(prev => [newSub, ...prev]);
        setToast({ message: `Detected ${newSub.name} subscription`, type: "success" });
      } else {
        throw new Error("Could not parse receipt");
      }
    } catch (error) {
      setToast({ message: "Failed to parse receipt. Please add manually.", type: "error" });
    } finally {
      setIsProcessingFile(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Service name is required";
    if (!formData.cost || parseFloat(formData.cost) <= 0) errors.cost = "Valid cost is required";
    if (!formData.category.trim()) errors.category = "Category is required";
    if (!formData.nextRenewal) errors.nextRenewal = "Renewal date is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    const newSub: Subscription = {
      id: Date.now().toString(),
      name: formData.name,
      cost: parseFloat(formData.cost),
      category: formData.category,
      billingCycle: formData.billingCycle,
      nextRenewal: formData.nextRenewal,
      cancellationLink: formData.cancellationLink,
      detectedDate: new Date().toISOString().split('T')[0]
    };
    
    setSubscriptions(prev => [newSub, ...prev]);
    setShowAddModal(false);
    setFormData({ name: "", cost: "", category: "", billingCycle: "monthly", nextRenewal: "", cancellationLink: "" });
    setToast({ message: "Subscription added successfully", type: "success" });
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(subscriptions, null, 2);
    navigator.clipboard.writeText(dataStr);
    setToast({ message: "Data copied to clipboard", type: "success" });
  };

  const tabs = [
    { id: "home", label: "Home", icon: Home },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "settings", label: "Settings", icon: Settings },
  ] as const;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="space-y-4 w-64">
          <div className="h-8 bg-white/[0.05] rounded-lg animate-pulse" />
          <div className="h-32 bg-white/[0.05] rounded-[20px] animate-pulse" />
          <div className="h-32 bg-white/[0.05] rounded-[20px] animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="sticky top-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#a78bfa] flex items-center justify-center">
              <span className="text-black font-bold text-sm">S</span>
            </div>
            <span className="font-semibold text-white/90">SubSleuth</span>
          </div>
          
          <div className="flex items-center gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                    isActive 
                      ? "bg-[#a78bfa]/10 text-[#a78bfa]" 
                      : "text-white/60 hover:text-white/90 hover:bg-white/[0.05]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-4 py-6">
        {activeTab === "home" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-white/90 mb-1">Subscriptions</h1>
                <p className="text-sm text-white/50">Track and manage your SaaS spending</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-200 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add subscription
              </button>
            </div>

            <UploadZone onFileSelect={handleFileUpload} isProcessing={isProcessingFile} />

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  placeholder="Search subscriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 bg-[#141414] border border-white/[0.08] rounded-lg text-sm text-white/90 placeholder:text-white/30 focus:border-[#a78bfa] focus:outline-none transition-colors"
                />
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="h-10 pl-3 pr-10 bg-[#141414] border border-white/[0.08] rounded-lg text-sm text-white/90 focus:border-[#a78bfa] focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="date">Sort by renewal date</option>
                  <option value="cost">Sort by cost</option>
                  <option value="name">Sort by name</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
              </div>
            </div>

            {filteredSubscriptions.length === 0 ? (
              <div className="text-center py-16 bg-[#141414] rounded-[20px] border border-white/[0.08]">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-white/[0.05] flex items-center justify-center">
                  <Search className="w-6 h-6 text-white/30" />
                </div>
                <h3 className="text-white/90 font-medium mb-2">No subscriptions found</h3>
                <p className="text-sm text-white/50 mb-4">Try adjusting your search or add a new subscription</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="text-[#a78bfa] hover:text-[#8b5cf6] text-sm font-medium"
                >
                  Add your first subscription
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSubscriptions.map(sub => (
                  <SubscriptionCard 
                    key={sub.id} 
                    subscription={sub} 
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-white/90 mb-1">Dashboard</h1>
              <p className="text-sm text-white/50">Overview of your subscription spending</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                title="Monthly Spend"
                value={`$${totalMonthly.toFixed(2)}`}
                trend="up"
                change="+12%"
                icon="money"
              />
              <StatsCard
                title="Yearly Projection"
                value={`$${yearlyProjection.toFixed(2)}`}
                icon="money"
              />
              <StatsCard
                title="Active Subscriptions"
                value={subscriptions.length.toString()}
                icon="card"
              />
              <StatsCard
                title="Upcoming Renewals"
                value={upcomingRenewals.toString()}
                trend="down"
                change="This month"
                icon="default"
              />
            </div>

            <div className="bg-[#141414] rounded-[20px] border border-white/[0.08] p-6">
              <h2 className="text-lg font-semibold text-white/90 mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {subscriptions.slice(0, 5).map(sub => (
                  <div key={sub.id} className="flex items-center justify-between py-2 border-b border-white/[0.05] last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#a78bfa]/10 flex items-center justify-center text-xs font-medium text-[#a78bfa]">
                        {sub.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white/90">{sub.name}</p>
                        <p className="text-xs text-white/40">Detected from {sub.emailSource || "manual entry"}</p>
                      </div>
                    </div>
                    <span className="text-xs text-white/40">{sub.detectedDate}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-white/90 mb-1">Settings</h1>
              <p className="text-sm text-white/50">Manage your account preferences</p>
            </div>

            <div className="bg-[#141414] rounded-[20px] border border-white/[0.08] p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/[0.05]">
                    <User className="w-5 h-5 text-[#a78bfa]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white/90">Display Name</h3>
                    <p className="text-xs text-white/40">How you appear in the app</p>
                  </div>
                </div>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="h-9 px-3 bg-[#0a0a0a] border border-white/[0.08] rounded-lg text-sm text-white/90 focus:border-[#a78bfa] focus:outline-none w-48"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/[0.05]">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/[0.05]">
                    {darkMode ? <Moon className="w-5 h-5 text-[#a78bfa]" /> : <Sun className="w-5 h-5 text-[#a78bfa]" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white/90">Dark Mode</h3>
                    <p className="text-xs text-white/40">Toggle interface theme</p>
                  </div>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    "w-11 h-6 rounded-full transition-colors relative",
                    darkMode ? "bg-[#a78bfa]" : "bg-white/[0.1]"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                    darkMode ? "left-6" : "left-1"
                  )} />
                </button>
              </div>

              <div className="pt-4 border-t border-white/[0.05]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/[0.05]">
                      <Download className="w-5 h-5 text-[#a78bfa]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-white/90">Export Data</h3>
                      <p className="text-xs text-white/40">Download your subscription data</p>
                    </div>
                  </div>
                  <button
                    onClick={handleExport}
                    className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg text-sm font-medium text-white/90 transition-colors"
                  >
                    Export JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-[20px] border border-white/[0.08] w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white/90">Add Subscription</h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-white/[0.05] rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-white/60" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Service Name</label>
                <input
                  type="text"
                  placeholder="e.g., Adobe Creative Cloud"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className={cn(
                    "w-full h-10 px-3 bg-[#0a0a0a] border rounded-lg text-sm text-white/90 placeholder:text-white/30 focus:border-[#a78bfa] focus:outline-none transition-colors",
                    formErrors.name ? "border-[#e5484d]" : "border-white/[0.08]"
                  )}
                />
                {formErrors.name && <p className="mt-1.5 text-xs text-[#e5484d]">{formErrors.name}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 29.99"
                    value={formData.cost}
                    onChange={(e) => setFormData({...formData, cost: e.target.value})}
                    className={cn(
                      "w-full h-10 px-3 bg-[#0a0a0a] border rounded-lg text-sm text-white/90 placeholder:text-white/30 focus:border-[#a78bfa] focus:outline-none transition-colors",
                      formErrors.cost ? "border-[#e5484d]" : "border-white/[0.08]"
                    )}
                  />
                  {formErrors.cost && <p className="mt-1.5 text-xs text-[#e5484d]">{formErrors.cost}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Billing</label>
                  <select
                    value={formData.billingCycle}
                    onChange={(e) => setFormData({...formData, billingCycle: e.target.value as typeof formData.billingCycle})}
                    className="w-full h-10 px-3 bg-[#0a0a0a] border border-white/[0.08] rounded-lg text-sm text-white/90 focus:border-[#a78bfa] focus:outline-none"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Category</label>
                <input
                  type="text"
                  placeholder="e.g., Design, Productivity"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className={cn(
                    "w-full h-10 px-3 bg-[#0a0a0a] border rounded-lg text-sm text-white/90 placeholder:text-white/30 focus:border-[#a78bfa] focus:outline-none transition-colors",
                    formErrors.category ? "border-[#e5484d]" : "border-white/[0.08]"
                  )}
                />
                {formErrors.category && <p className="mt-1.5 text-xs text-[#e5484d]">{formErrors.category}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Next Renewal</label>
                <input
                  type="date"
                  value={formData.nextRenewal}
                  onChange={(e) => setFormData({...formData, nextRenewal: e.target.value})}
                  className={cn(
                    "w-full h-10 px-3 bg-[#0a0a0a] border rounded-lg text-sm text-white/90 focus:border-[#a78bfa] focus:outline-none transition-colors",
                    formErrors.nextRenewal ? "border-[#e5484d]" : "border-white/[0.08]"
                  )}
                />
                {formErrors.nextRenewal && <p className="mt-1.5 text-xs text-[#e5484d]">{formErrors.nextRenewal}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Cancellation Link (optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.cancellationLink}
                  onChange={(e) => setFormData({...formData, cancellationLink: e.target.value})}
                  className="w-full h-10 px-3 bg-[#0a0a0a] border border-white/[0.08] rounded-lg text-sm text-white/90 placeholder:text-white/30 focus:border-[#a78bfa] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 h-10 px-4 border border-white/[0.08] rounded-lg text-sm font-medium text-white/70 hover:bg-white/[0.05] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 px-4 bg-white text-black rounded-lg text-sm font-medium hover:bg-gray-200 active:scale-95 transition-all"
                >
                  Add Subscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}