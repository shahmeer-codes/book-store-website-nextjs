// "use client";
// import React, { useState } from "react";
// import { useRouter } from "next/navigation";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { FormField } from "@/components/ui/form-field";
// import { ShieldCheck, Lock, Mail, Loader2, ArrowLeft, Terminal } from "lucide-react";
// import Link from "next/link";
// import toast from "react-hot-toast";
// import axios from "axios";

// export default function AdminLoginPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
//   const [form, setForm] = useState({ email: "", password: "" });

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const { data } = await axios.post("/api/admin/login", form);
//       if (data.success) {
//         toast.success("Identity Verified. Access Granted.");
//         router.push("/admin");
//         router.refresh();
//       }
//     } catch (err: any) {
//       toast.error(err.response?.data?.error || "Verification failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#020617] px-4 py-12 selection:bg-brand-500/30">
//       <div className="absolute inset-0 bg-grid-slate-900/50 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" />
      
//       <div className="w-full max-w-md relative z-10 animate-fade-in">
//         <div className="flex flex-col items-center mb-8">
//           <Link href="/" className="flex items-center gap-2 group mb-8">
//             <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shadow-2xl group-hover:border-slate-500 transition-all duration-300">
//               <ShieldCheck className="w-6 h-6 text-brand-500" />
//             </div>
//             <div className="flex flex-col">
//               <span className="font-display font-bold text-xl tracking-tight text-white leading-none">BookVault</span>
//               <span className="text-[10px] uppercase tracking-[0.2em] text-brand-500 font-bold mt-1">Admin Central</span>
//             </div>
//           </Link>
//           <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">
//             <Terminal className="w-3 h-3" /> System Verification
//           </div>
//           <h1 className="text-2xl font-bold tracking-tight text-white">Restricted Access</h1>
//           <p className="text-slate-400 text-sm mt-1.5 text-center">
//             Authorized personnel only. All access is logged and monitored.
//           </p>
//         </div>

//         <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl shadow-black">
//           <CardContent className="pt-8">
//             <form onSubmit={handleSubmit} className="space-y-5">
//               <FormField label={<span className="text-slate-300">Official Email</span>} required>
//                 <div className="relative group">
//                   <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-brand-500 transition-colors" />
//                   <Input
//                     type="email"
//                     placeholder="admin@bookvault.com"
//                     className="pl-10 h-11 bg-slate-950/50 border-slate-800 text-slate-200 placeholder:text-slate-700 focus:border-brand-500/50 focus:ring-brand-500/20 transition-all"
//                     value={form.email}
//                     onChange={(e) => setForm({ ...form, email: e.target.value })}
//                     required
//                   />
//                 </div>
//               </FormField>
//               <FormField label={<span className="text-slate-300">Secret Key</span>} required>
//                 <div className="relative group">
//                   <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-brand-500 transition-colors" />
//                   <Input
//                     type="password"
//                     placeholder="••••••••••••"
//                     className="pl-10 h-11 bg-slate-950/50 border-slate-800 text-slate-200 placeholder:text-slate-700 focus:border-brand-500/50 focus:ring-brand-500/20 transition-all"
//                     value={form.password}
//                     onChange={(e) => setForm({ ...form, password: e.target.value })}
//                     required
//                   />
//                 </div>
//               </FormField>
              
//               <Button 
//                 type="submit" 
//                 className="w-full h-11 font-bold gap-2 mt-2 bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-600/20 active:scale-[0.98] transition-all" 
//                 disabled={loading}
//               >
//                 {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Identity"}
//               </Button>
//             </form>
//           </CardContent>
//           <CardFooter className="flex border-t border-slate-800/80 bg-slate-950/30 py-4 px-6 rounded-b-xl justify-between items-center">
//             <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-white flex items-center gap-1.5 transition-colors group">
//               <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Public Site
//             </Link>
//             <div className="flex gap-1.5">
//               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
//               <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Core Secure</span>
//             </div>
//           </CardFooter>
//         </Card>
        
//         <div className="mt-12 flex flex-col items-center gap-4">
//            <p className="text-[10px] text-slate-600 text-center uppercase tracking-[0.3em] font-medium max-w-xs leading-relaxed">
//             Proprietary Security System &copy; {new Date().getFullYear()} BookVault Global Operations
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }
