import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Users, RefreshCcw, Film, Palette, Smartphone } from 'lucide-react';
import './InfoPages.css';

const Manual: React.FC = () => {
  const navigate = useNavigate();

  const steps = [
    {
      id: 1,
      icon: <Camera size={28} color="#fca5a5" />,
      title: "Initialize Camera",
      desc: "Tap the 'START NEW ROLL' button on the hub to grant camera access. Ensure a well-lit environment for crystal clear aesthetic results.",
      accent: "#fca5a5"
    },
    {
      id: 2,
      icon: <Users size={28} color="#fef08a" />,
      title: "Set Timer & Pose",
      desc: "Choose your preferred interval timer (3s, 5s, 7s) on the prompt and hit 'START SESSION'. Strike a pose as the camera takes 3 consecutive photos!",
      accent: "#fef08a"
    },
    {
      id: 3,
      icon: <RefreshCcw size={28} color="#86efac" />,
      title: "Review & Retake",
      desc: "Double-check your freshly captured shots. If a specific frame isn't quite right, you can 'RETAKE' it individually, or 'ABORT ROLL' to start over completely.",
      accent: "#86efac"
    },
    {
      id: 4,
      icon: <Palette size={28} color="#93c5fd" />,
      title: "Design Your Print",
      desc: "Assemble your photos! Choose a Canvas Format (Classic Strip or 2x2 Grid), apply a chemical filter, and select a premium thematic paper stock.",
      accent: "#93c5fd"
    },
    {
      id: 5,
      icon: <Film size={28} color="#c084fc" />,
      title: "Export & Animate",
      desc: "Download your classic high-res Photostrip, or take it to the next level by generating an exclusive Boomerang GIF animation.",
      accent: "#c084fc"
    },
    {
      id: 6,
      icon: <Smartphone size={28} color="#fda4af" />,
      title: "Share Instantly",
      desc: "Hit the 'SHARE WITH FRIENDS' button to summon a sleek QR Code. Scan it with your phone's camera to seamlessly download the photos straight to your gallery.",
      accent: "#fda4af"
    }
  ];

  return (
    <div className="home-container page-container" style={{ minHeight: '100vh', justifyContent: 'flex-start' }}>
      <div className="info-wrapper manual-wrapper">
        
        <header className="info-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <h1 className="text-amber-glow" style={{ textShadow: 'none' }}>USER MANUAL</h1>
          <p style={{ letterSpacing: '3px' }}>STANDARDIZED OPERATING PROCEDURE</p>
        </header>

        <main className="manual-grid animate-fade-in">
          {steps.map((step) => (
            <div 
              key={step.id} 
              className="manual-card"
            >
              <div className="manual-icon-shield" style={{ boxShadow: `inset 0 0 20px ${step.accent}20, 0 5px 15px rgba(0,0,0,0.2)` }}>
                {step.icon}
                <div className="manual-step-badge" style={{ backgroundColor: step.accent }}>
                  {step.id}
                </div>
              </div>
              
              <div className="manual-content">
                <h3 className="manual-title">{step.title}</h3>
                <p className="manual-desc">{step.desc}</p>
              </div>
            </div>
          ))}
        </main>

        <div className="nav-actions">
          <button 
            className="btn-3d" 
            onClick={() => navigate('/')}
          >
            &lt; RETURN TO HOME
          </button>
        </div>

      </div>
    </div>
  );
};

export default Manual;
