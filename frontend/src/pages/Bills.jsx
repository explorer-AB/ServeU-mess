import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Receipt, Calendar, FileText, CreditCard, Download, Loader } from 'lucide-react';

const Bills = () => {
  const { addToast } = useToast();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

  const fetchMyBills = async () => {
    try {
      const res = await api.get('/billing/my-bills');
      setBills(res.data.data);
    } catch (err) {
      addToast('Failed to load your bills.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBills();
  }, [addToast]);

  // Load Razorpay SDK Script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (bill) => {
    setPayingId(bill._id);
    const isScriptLoaded = await loadRazorpayScript();

    if (!isScriptLoaded) {
      addToast('Razorpay SDK failed to load. Are you offline?', 'error');
      setPayingId(null);
      return;
    }

    try {
      // 1. Create order on backend
      const response = await api.post(`/billing/${bill._id}/pay`);
      const { orderId, amount, currency, keyId } = response.data.data;

      // 2. Open Razorpay payment gateway options
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'ServeU',
        description: `Mess Bill for ${bill.billingPeriod}`,
        image: 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg',
        order_id: orderId,
        handler: async (paymentResponse) => {
          try {
            // 3. Verify payment signature on backend
            const verifyRes = await api.post('/billing/verify-payment', {
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
              billId: bill._id,
            });

            addToast('Payment completed successfully!', 'success');
            fetchMyBills(); // Reload list
          } catch (err) {
            addToast('Payment verification failed on server.', 'error');
          }
        },
        prefill: {
          name: 'Student Name',
          email: 'student@example.com',
        },
        theme: {
          color: '#10b981', // Emerald Green
        },
        modal: {
          ondismiss: () => {
            addToast('Payment cancelled.', 'info');
            setPayingId(null);
          },
        },
      };

      // In mock mode, if order contains mock = true, simulate signature verification automatically
      if (orderId.startsWith('order_mock_')) {
        addToast('[Demo Mode] Simulating payment gateway...', 'info');
        setTimeout(async () => {
          try {
            await api.post('/billing/verify-payment', {
              razorpay_order_id: orderId,
              razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 10)}`,
              razorpay_signature: 'MOCK_VERIFIED',
              billId: bill._id,
            });
            addToast('Payment mock completed successfully!', 'success');
            fetchMyBills();
          } catch (err) {
            addToast('Mock Verification failed.', 'error');
          } finally {
            setPayingId(null);
          }
        }, 1500);
      } else {
        const rzp = new window.Razorpay(options);
        rzp.open();
        setPayingId(null);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error starting checkout.', 'error');
      setPayingId(null);
    }
  };

  const handleDownloadInvoice = (bill) => {
    if (!bill.invoicePdfUrl) {
      addToast('Invoice PDF not available.', 'error');
      return;
    }
    const pdfUrl = `http://localhost:5000${bill.invoicePdfUrl}`;
    window.open(pdfUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
          My Bills & Invoices
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Review generated bills, pay online securely, and download computer-generated PDF receipts.
        </p>
      </div>

      {/* Bills list */}
      <div className="glass-panel overflow-hidden border border-darkBorder">
        {bills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-darkBorder text-xs text-gray-400 font-bold uppercase tracking-wider">
                  <th className="p-4">Billing Period</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Billable Days</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Invoice</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkBorder text-xs md:text-sm text-gray-300">
                {bills.map((bill) => (
                  <tr key={bill._id} className="hover:bg-[#1a2333]/50 transition-colors">
                    {/* Period */}
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-primary-400" />
                      {bill.billingPeriod}
                    </td>
                    {/* Range */}
                    <td className="p-4 text-xs text-gray-400">
                      {new Date(bill.startDate).toLocaleDateString()} - {new Date(bill.endDate).toLocaleDateString()}
                    </td>
                    {/* Consumed days */}
                    <td className="p-4 text-xs">
                      {bill.consumedDays} Days <span className="text-gray-500">({bill.totalDays - bill.consumedDays} leaves)</span>
                    </td>
                    {/* Amount */}
                    <td className="p-4 font-extrabold text-white">
                      INR {bill.totalAmount.toLocaleString()}
                    </td>
                    {/* Status */}
                    <td className="p-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        bill.status === 'paid'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                          : bill.status === 'overdue'
                          ? 'bg-red-950 text-red-400 border border-red-900'
                          : 'bg-amber-950 text-amber-400 border border-amber-900'
                      }`}>
                        {bill.status}
                      </span>
                    </td>
                    {/* Invoice Download */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDownloadInvoice(bill)}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-gray-300 border border-darkBorder hover:text-white transition-colors cursor-pointer"
                        title="Download Invoice PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                    {/* Action */}
                    <td className="p-4 text-right">
                      {bill.status !== 'paid' ? (
                        <button
                          onClick={() => handlePayment(bill)}
                          disabled={payingId === bill._id}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 ml-auto cursor-pointer"
                        >
                          {payingId === bill._id ? (
                            <>
                              <Loader className="w-3.5 h-3.5 animate-spin" />
                              <span>Processing...</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Pay Now</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-400 font-semibold flex items-center justify-end gap-1.5">
                          ✓ Paid
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center p-8 text-gray-500 italic">No bill statements generated.</div>
        )}
      </div>
    </div>
  );
};

export default Bills;
