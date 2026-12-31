import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AudioPlayer from '../components/AudioPlayer';
import api from '../services/api';

export default function WeddingLayout() {
  const [audioTrack, setAudioTrack] = useState(null);

  useEffect(() => {
    let active = true;
    api.get('/weddings/christeena-jettin')
      .then((res) => {
        if (active && res.data.success) {
          setAudioTrack(res.data.wedding?.audioTrack || null);
        }
      })
      .catch((error) => {
        console.error('Unable to load wedding music settings:', error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface antialiased">
      <Navbar />
      <div className="flex-grow">
        <Outlet />
      </div>
      <AudioPlayer audioUrl={audioTrack?.url} title={audioTrack?.title} />
      <Footer />
    </div>
  );
}
