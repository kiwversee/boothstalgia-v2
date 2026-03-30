import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Users, RefreshCcw, Film, Download } from 'lucide-react';
import './InfoPages.css';

const Manual: React.FC = () => {
  const navigate = useNavigate();

  const steps = [
    {
      id: 1,
      icon: <Camera size={28} />,
      title: "Begin Capture",
      desc: "Tekan tombol 'BEGIN CAPTURE' di layar utama untuk menginisialisasi modul kamera. Pastikan pencahayaan cukup untuk hasil optimal."
    },
    {
      id: 2,
      icon: <Users size={28} />,
      title: "Strike a Pose",
      desc: "Sistem akan menghitung mundur dan menjepret 3 foto secara otomatis berturut-turut. Bersiaplah dan ikuti instruksi pada layar."
    },
    {
      id: 3,
      icon: <RefreshCcw size={28} />,
      title: "Review & Retake",
      desc: "Anda dapat melihat hasil sementara. Jika ada gaya yang kurang pas, klik foto tersebut untuk melakukan foto ulang (retake) khusus pada frame tersebut."
    },
    {
      id: 4,
      icon: <Film size={28} />,
      title: "Develop Film",
      desc: "Pilih filter warna retro favorit Anda dan desain frame photostrip (vertical/landscape) sebelum mencetaknya ke format digital."
    },
    {
      id: 5,
      icon: <Download size={28} />,
      title: "Save Output",
      desc: "Tekan tombol 'PRINT / DOWNLOAD' untuk menyimpan hasil photostrip HD ke perangkat Anda."
    }
  ];

  return (
    <div className="home-container page-container" style={{ minHeight: '100vh', justifyContent: 'flex-start' }}>
      <div className="info-wrapper">
        
        <header className="info-header">
          <h1 className="text-amber-glow">USER MANUAL</h1>
          <p>STANDARDIZED OPERATING PROCEDURE // VER 2.0</p>
        </header>

        <main className="info-card">
          <div className="step-container">
            {steps.map((step) => (
              <div 
                key={step.id} 
                className="step-item"
              >
                <div className="step-icon-wrapper">
                  {step.icon}
                </div>
                <div className="step-content">
                  <h3 className="step-title">
                    <span className="step-number">0{step.id}</span>
                    {step.title}
                  </h3>
                  <p className="step-desc">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </main>

        <div className="nav-actions">
          <button 
            className="btn-3d" 
            onClick={() => navigate('/')}
          >
            &lt; RETURN TO HUB
          </button>
        </div>

      </div>
    </div>
  );
};

export default Manual;
