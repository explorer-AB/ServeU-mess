import React, { useEffect, useState, useRef, useCallback } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { ClipboardCheck, Calendar, CheckSquare, Square, Loader, QrCode, Search } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const Attendance = () => {
  const { addToast } = useToast();
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState({}); // studentId -> { breakfast, lunch, dinner, _id }
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const lastScannedRef = useRef({ id: '', time: 0 });

  const fetchAttendanceAndStudents = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      // 1. Fetch all students
      const studentRes = await api.get('/admin/students');
      const activeStudents = studentRes.data.data.filter((s) => s.status === 'active');
      setStudents(activeStudents);

      // 2. Fetch existing attendance for chosen date
      const attRes = await api.get(`/attendance/date/${date}`);
      const records = attRes.data.data;

      // 3. Map records to state lookup dictionary
      const lookup = {};
      activeStudents.forEach((student) => {
        const record = records.find((r) => r.studentId._id === student._id);
        lookup[student._id] = {
          breakfast: record?.meals?.breakfast || false,
          lunch: record?.meals?.lunch || false,
          dinner: record?.meals?.dinner || false,
          _id: record?._id || null,
        };
      });

      setAttendanceData(lookup);
    } catch (err) {
      addToast('Failed to load students or attendance records.', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [date, addToast]);

  useEffect(() => {
    fetchAttendanceAndStudents();
  }, [fetchAttendanceAndStudents]);

  // Handle Scanner Mount/Unmount
  useEffect(() => {
    let scanner = null;
    if (showScanner) {
      const timer = setTimeout(() => {
        const element = document.getElementById('qr-reader');
        if (!element) return;

        try {
          scanner = new Html5QrcodeScanner(
            'qr-reader',
            { fps: 10, qrbox: { width: 250, height: 250 }, rememberLastUsedCamera: true },
            /* verbose= */ false
          );

          const onScanSuccess = async (decodedText) => {
            const now = Date.now();
            const last = lastScannedRef.current;
            if (last.id === decodedText && now - last.time < 4000) {
              return; // Throttled duplicate scans within 4s
            }
            lastScannedRef.current = { id: decodedText, time: now };

            try {
              const res = await api.post('/attendance/scan-qr', { studentId: decodedText });
              if (res.data.success) {
                // Beep audio feedback
                try {
                  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                  const oscillator = audioCtx.createOscillator();
                  const gainNode = audioCtx.createGain();
                  oscillator.connect(gainNode);
                  gainNode.connect(audioCtx.destination);
                  oscillator.type = 'sine';
                  oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
                  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
                  oscillator.start();
                  oscillator.stop(audioCtx.currentTime + 0.15);
                } catch (soundErr) {
                  console.error('Failed to play beep sound:', soundErr);
                }

                if (res.data.alreadyMarked) {
                  addToast(res.data.message, 'info');
                } else {
                  addToast(
                    res.data.message + (res.data.warning ? ` (${res.data.warning})` : ''),
                    res.data.warning ? 'warning' : 'success'
                  );
                }
                
                // Silent refresh of the list
                fetchAttendanceAndStudents(true);
              }
            } catch (err) {
              const errMsg = err.response?.data?.message || 'Scan logging failed.';
              addToast(errMsg, 'error');

              // Error sound audio feedback
              try {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                oscillator.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
                gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
                oscillator.start();
                oscillator.stop(audioCtx.currentTime + 0.3);
              } catch (soundErr) {
                console.error('Failed to play error sound:', soundErr);
              }
            }
          };

          const onScanFailure = (error) => {
            // Ignore failure logs to keep console clean
          };

          scanner.render(onScanSuccess, onScanFailure);
        } catch (err) {
          console.error("Html5QrcodeScanner creation error:", err);
          addToast("Failed to initialize camera scanner.", "error");
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        if (scanner) {
          scanner.clear().catch((e) => console.error("Scanner clear error on cleanUp:", e));
        }
      };
    }
  }, [showScanner, fetchAttendanceAndStudents, addToast]);

  const toggleMeal = (studentId, mealType) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [mealType]: !prev[studentId][mealType],
      },
    }));
  };

  const handleSaveStudent = async (studentId) => {
    setSavingId(studentId);
    try {
      const data = attendanceData[studentId];
      await api.post('/attendance/mark', {
        studentId,
        dateString: date,
        meals: {
          breakfast: data.breakfast,
          lunch: data.lunch,
          dinner: data.dinner,
        },
      });
      addToast('Attendance updated successfully.', 'success');
    } catch (err) {
      addToast('Error saving attendance details.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  if (loading && students.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
            Attendance Logging
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Mark breakfast, lunch, and dinner check-ins. Saving automatically scales raw pantry stocks.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Scan QR Code Toggle Button */}
          <button
            onClick={() => setShowScanner((prev) => !prev)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
              showScanner
                ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                : 'bg-darkCard border-darkBorder text-gray-300 hover:text-white hover:border-gray-500'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{showScanner ? 'Close Scanner' : 'Scan QR Code'}</span>
          </button>

          {/* Date Selector */}
          <div className="flex items-center gap-3 bg-darkCard border border-darkBorder px-4 py-2 rounded-xl">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-sm font-semibold text-white border-none focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Scanner Panel */}
      {showScanner && (
        <div className="glass-panel p-6 border border-emerald-500/20 bg-gradient-to-tr from-darkCard via-darkCard to-emerald-950/10 flex flex-col items-center justify-center gap-4 relative overflow-hidden transition-all duration-300">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-emerald-500 rounded-full blur-[60px] opacity-10" />
          <div className="w-full flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">QR Code Reader</h3>
              <p className="text-xs text-gray-400 mt-0.5">Present student QR ID to the camera feed</p>
            </div>
            <button
              onClick={() => setShowScanner(false)}
              className="px-3 py-1.5 bg-[#1f2937] hover:bg-[#374151] border border-darkBorder text-gray-300 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Close Camera
            </button>
          </div>
          
          <div className="w-full max-w-md bg-[#111827] border border-darkBorder rounded-xl overflow-hidden p-2">
            <div id="qr-reader" className="w-full rounded-lg overflow-hidden" />
          </div>

          <div className="text-[10px] text-gray-500 italic max-w-sm text-center">
            Camera permissions required. Throttled scan frequency: 4s per student.
          </div>
        </div>
      )}

      {/* Search Input Bar */}
      <div className="glass-panel p-4 border border-darkBorder bg-[#111827]/30 flex items-center gap-3">
        <div className="relative flex-grow max-w-md">
          <input
            type="text"
            placeholder="Search student by name or roll number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#111827] border border-darkBorder rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <div className="absolute left-3 top-2.5 text-gray-500">
            <Search className="w-4 h-4" />
          </div>
        </div>
        
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="px-3 py-1.5 bg-[#1f2937] hover:bg-[#374151] border border-darkBorder text-gray-400 hover:text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
          >
            Clear Search
          </button>
        )}
      </div>

      {/* Attendance Grid */}
      <div className="glass-panel overflow-hidden border border-darkBorder relative">
        {loading && (
          <div className="absolute inset-0 bg-[#0b0f19]/85 backdrop-blur-sm flex items-center justify-center z-10">
            <Loader className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        )}
        {(() => {
          const filteredStudents = students.filter((student) => {
            const query = searchQuery.toLowerCase();
            const nameMatch = student.name.toLowerCase().includes(query);
            const rollMatch = student.studentDetails?.rollNo?.toLowerCase().includes(query);
            return nameMatch || rollMatch;
          });

          if (students.length === 0) {
            return <div className="text-center p-8 text-gray-500 italic">No active students registered.</div>;
          }

          if (filteredStudents.length === 0) {
            return <div className="text-center p-8 text-gray-500 italic">No matching students found for "{searchQuery}".</div>;
          }

          return (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-darkBorder text-xs text-gray-400 font-bold uppercase tracking-wider">
                    <th className="p-4">Student Details</th>
                    <th className="p-4 text-center">Breakfast</th>
                    <th className="p-4 text-center">Lunch</th>
                    <th className="p-4 text-center">Dinner</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkBorder text-xs md:text-sm text-gray-300">
                  {filteredStudents.map((student) => {
                    const data = attendanceData[student._id] || { breakfast: false, lunch: false, dinner: false };
                    const isSaving = savingId === student._id;

                    return (
                      <tr key={student._id} className="hover:bg-[#1a2333]/50 transition-colors">
                        {/* Name & Room details */}
                        <td className="p-4">
                          <p className="font-bold text-white">{student.name}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            Room {student.studentDetails?.roomNo || 'N/A'} &bull; Roll: {student.studentDetails?.rollNo || 'N/A'}
                          </p>
                        </td>

                        {/* Breakfast check */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => toggleMeal(student._id, 'breakfast')}
                            className="mx-auto flex items-center justify-center p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {data.breakfast ? (
                              <CheckSquare className="w-6 h-6 text-emerald-500 fill-emerald-950" />
                            ) : (
                              <Square className="w-6 h-6 stroke-darkBorder" />
                            )}
                          </button>
                        </td>

                        {/* Lunch check */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => toggleMeal(student._id, 'lunch')}
                            className="mx-auto flex items-center justify-center p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {data.lunch ? (
                              <CheckSquare className="w-6 h-6 text-emerald-500 fill-emerald-950" />
                            ) : (
                              <Square className="w-6 h-6 stroke-darkBorder" />
                            )}
                          </button>
                        </td>

                        {/* Dinner check */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => toggleMeal(student._id, 'dinner')}
                            className="mx-auto flex items-center justify-center p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {data.dinner ? (
                              <CheckSquare className="w-6 h-6 text-emerald-500 fill-emerald-950" />
                            ) : (
                              <Square className="w-6 h-6 stroke-darkBorder" />
                            )}
                          </button>
                        </td>

                        {/* Action save */}
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleSaveStudent(student._id)}
                            disabled={isSaving}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                          >
                            {isSaving ? (
                              <>
                                <Loader className="w-3 h-3 animate-spin" />
                                <span>Saving...</span>
                              </>
                            ) : (
                              <span>Save</span>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default Attendance;
