import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Heart, 
  X, 
  CreditCard, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  Coins, 
  ShieldCheck,
  ExternalLink 
} from "lucide-react";

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
  onSuccessNotification?: (title: string, body: string) => void;
}

export default function DonationModal({ isOpen, onClose, userEmail = "Peter.B.Holt@gmail.com", onSuccessNotification }: DonationModalProps) {
  const [amount, setAmount] = useState<string>("15");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<any | null>(null);
  const [stats, setStats] = useState<{ totalSessionRaised: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Fetch latest donation ticker from backend
      fetch("/api/astrology/donations")
        .then((res) => res.json())
        .then((data) => setStats(data))
        .catch(() => {});
    }
  }, [isOpen]);

  const handleAmountSelect = (val: string) => {
    setAmount(val);
    setCustomAmount("");
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9.]/g, "");
    setCustomAmount(val);
    setAmount("custom");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const finalAmount = amount === "custom" ? parseFloat(customAmount) : parseFloat(amount);
    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      alert("Please enter a valid amount.");
      setIsLoading(false);
      return;
    }

    try {
      // Register in local server session statistics database (for active dashboards)
      const res = await fetch("/api/astrology/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalAmount,
          donorEmail: userEmail,
          message: message || "Direct stellar support via PayPal",
        }),
      });

      if (!res.ok) {
        throw new Error("Local registry failed.");
      }

      const data = await res.json();
      setResult(data);

      if (onSuccessNotification) {
        onSuccessNotification(
          "💖 Secure PayPal Portal Armed",
          `Aetherial registry recorded! Forwarding to PayPal for $${finalAmount.toFixed(2)} USD...`
        );
      }

      // Build and dispatch official PayPal Donation parameters
      const payPalForm = document.createElement("form");
      payPalForm.method = "POST";
      payPalForm.action = "https://www.paypal.com/cgi-bin/webscr";
      payPalForm.target = "_blank"; // Open in securely separated tab

      const fields: Record<string, string> = {
        cmd: "_donations",
        business: "peter.b.holt@gmail.com",
        item_name: "Support Aetherial Cosmos Website and Server Maintenance",
        amount: finalAmount.toString(),
        currency_code: "USD",
        no_shipping: "1",
        no_note: "0",
        return: window.location.href,
        cancel_return: window.location.href,
        rm: "2",
      };

      for (const [key, value] of Object.entries(fields)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        payPalForm.appendChild(input);
      }

      document.body.appendChild(payPalForm);
      payPalForm.submit();
      document.body.removeChild(payPalForm);

    } catch (err) {
      console.error("PayPal redirect error:", err);
      alert("There was an issue opening the PayPal payment portal. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentBillAmount = amount === "custom" ? parseFloat(customAmount || "0") : parseFloat(amount);

  return (
    <div id="donation_modal_overlay" className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto selection:bg-purple-900/40">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="relative w-full max-w-lg bg-[#080414] border border-purple-500/40 rounded-3xl p-6 md:p-8 shadow-[0_0_80px_rgba(147,51,234,0.35)] my-auto"
        id="donation_modal_container"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="cursor-pointer absolute top-5 right-5 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all"
          title="Close Portal"
        >
          <X className="w-5 h-5" />
        </button>

        {!result ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Header Content */}
            <div className="space-y-1.5 pr-8">
              <div className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-mono tracking-widest uppercase">
                <Heart className="w-3.5 h-3.5 text-purple-400 fill-purple-400/20 animate-pulse" /> Live Settlement Portal
              </div>
              <h3 className="text-xl md:text-2xl font-semibold text-slate-100 font-display uppercase tracking-wider">
                Support the Cosmos
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Keep the star charts streaming! Support server hosting, domain fees, and continuous coordinate alignment. All transactions are securely routed through PayPal.
              </p>
            </div>

            {/* Donation stats ribbon */}
            {stats && (
              <div className="p-3.5 bg-purple-950/20 border border-purple-500/10 rounded-2xl flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Total Contributions This Session:</span>
                <span className="text-purple-300 font-bold tracking-wider">${stats.totalSessionRaised.toFixed(2)}</span>
              </div>
            )}

            {/* Secure PayPal Card On File Insight Wrapper */}
            <div className="bg-[#0b061d] border border-purple-500/20 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-purple-400" /> Secure PayPal Gateway
                </span>
                <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-400 font-mono">
                  Fully Functional
                </span>
              </div>
              
              <div className="bg-gradient-to-br from-indigo-950/30 to-purple-950/40 border border-purple-500/15 p-4 rounded-xl space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] text-purple-300 font-mono font-semibold">VERIFIED RECEIVER</p>
                    <p className="text-sm font-semibold tracking-wide text-slate-100 select-all">peter.b.holt@gmail.com</p>
                  </div>
                  {/* PayPal Logo Mock */}
                  <div className="flex flex-col items-end text-right font-mono">
                    <span className="text-xs font-bold text-sky-400 italic font-sans">Pay<span className="text-blue-500">Pal</span></span>
                    <span className="text-[8px] text-slate-500 leading-none">Instant Direct Send</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-end text-[9px] font-mono text-slate-400 pt-1 border-t border-white/5">
                  <div>
                    <span>SUPPORT TARGET</span>
                    <p className="text-slate-300 font-medium">Cosmic Upkeep & API costs</p>
                  </div>
                  <div>
                    <span>SECURITY</span>
                    <p className="text-emerald-400 font-semibold flex items-center gap-1 leading-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> PayPal Standard Checkout
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans text-center">
                This transaction operates strictly via standard billing. Support goes directly to the designer & developer at <strong>peter.b.holt@gmail.com</strong>.
              </p>
            </div>

            {/* Selector Presets */}
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-widest font-mono text-slate-400 font-semibold block">Select Contribution Level (USD)</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: "5", label: "$5" },
                  { value: "15", label: "$15" },
                  { value: "30", label: "$30" },
                  { value: "100", label: "$100" },
                ].map((p) => {
                  const active = amount === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => handleAmountSelect(p.value)}
                      className={`cursor-pointer py-2.5 rounded-xl border text-xs font-mono font-bold tracking-wider transition-all ${
                        active
                          ? "bg-purple-600/30 text-purple-200 border-purple-500 shadow-inner"
                          : "bg-black/35 text-slate-400 border-white/5 hover:border-purple-500/20 hover:text-slate-200"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Custom Selector Input */}
              <div className="relative mt-2">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">$</span>
                <input
                  type="text"
                  placeholder="Enter Custom Contribution Amount"
                  value={customAmount}
                  onChange={handleCustomChange}
                  className="w-full bg-black/40 border border-white/5 focus:border-purple-500/40 outline-none rounded-xl py-2.5 pl-8 pr-4 text-xs font-mono text-slate-200 placeholder-zinc-600 transition-all font-bold"
                />
              </div>
            </div>

            {/* Custom Intent Message */}
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-widest font-mono text-slate-400 font-semibold block">Intent or Message (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Keep up the high cosmic vibrations!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-black/40 border border-white/5 focus:border-purple-500/40 outline-none rounded-xl py-3 px-4 text-xs font-sans text-slate-200 placeholder-zinc-600 transition-all"
              />
            </div>

            {/* Complete Transaction Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading || (!currentBillAmount || currentBillAmount <= 0)}
                className="cursor-pointer w-full py-4 bg-purple-600 hover:bg-purple-700 active:scale-[0.98] disabled:scale-100 disabled:opacity-50 text-white font-semibold rounded-xl text-xs uppercase tracking-widest font-mono transition-all flex items-center justify-center gap-2 shadow-[0_4px_25px_rgba(123,47,247,0.45)]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-purple-200" />
                    <span>Launching Secure PayPal Portal...</span>
                  </>
                ) : (
                  <>
                    <Coins className="w-4 h-4 text-purple-100" />
                    <span>Proceed to Support (${currentBillAmount > 0 ? currentBillAmount.toFixed(2) : "0.00"} USD)</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[9px] text-slate-500 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Redirects securely to encrypted checkout managed by PayPal. Inc</span>
            </div>
          </form>
        ) : (
          /* SUCCESS STATE / REDIRECTED CONFIRMATION */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 space-y-6 animate-fade-in"
            id="donation_success_view"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h4 className="text-md md:text-lg font-bold font-display uppercase tracking-wider text-emerald-400">
                Stellar Invoice Handshake Formed
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed px-4">
                Thank you so much! We have registered your support coordinates. If the PayPal payment tab did not open automatically, please click below to complete the transition.
              </p>
            </div>

            {/* Direct Manual Link for Blockers */}
            <div className="pt-1">
              <a
                href={`https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=peter.b.holt@gmail.com&item_name=Support%20Aetherial%20Cosmos%20Website&amount=${currentBillAmount}&currency_code=USD&no_shipping=1&no_note=0`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_4px_15px_rgba(79,70,229,0.3)] hover:scale-105"
              >
                <ExternalLink className="w-4 h-4 text-indigo-100" />
                <span>Manually Open PayPal Tab (${currentBillAmount.toFixed(2)} USD)</span>
              </a>
            </div>

            {/* Receipt Summary Grid */}
            <div className="bg-black/30 border border-white/5 p-4 rounded-2xl max-w-sm mx-auto font-mono text-[10px] text-slate-400 space-y-2.5 text-left">
              <span className="text-[11px] uppercase tracking-widest text-slate-200 font-bold block pb-1 border-b border-white/5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin" /> Session Checkpoint Registry
              </span>
              <div className="flex justify-between">
                <span>Unique Invoice Ref:</span>
                <span className="text-indigo-300 select-all font-semibold uppercase">{result.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span>Direct PayPal Send:</span>
                <span className="text-slate-200 font-medium font-sans">peter.b.holt@gmail.com</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Amount Pledged:</span>
                <span className="text-yellow-405">${result.amountProcessed.toFixed(2)} USD</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-purple-300">Pending Settlement</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  onClose();
                }}
                className="cursor-pointer px-6 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-slate-300 font-mono text-xs uppercase tracking-widest rounded-xl transition-all"
              >
                Return to Dashboard
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
