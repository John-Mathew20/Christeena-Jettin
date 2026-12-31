import { useState, useEffect } from 'react';

/**
 * Shared Dynamic Countdown Hook.
 * Automatically computes target event based on the current date,
 * but allows users to toggle active tab between Engagement and Wedding.
 */
export function useCountdown(events = []) {
  const engagement = events.find((e) => e.type === 'engagement');
  const wedding = events.find((e) => e.type === 'wedding');

  const [activeTab, setActiveTab] = useState('auto'); // 'auto', 'engagement', 'wedding'
  const [timeLeft, setTimeLeft] = useState({
    days: '00',
    hours: '00',
    minutes: '00',
    seconds: '00',
    state: 'before_engagement',
    statusText: 'Until We Celebrate',
    countdownTitle: 'Counting down to our engagement',
    featuredEvent: engagement || null,
    isToday: false,
  });

  useEffect(() => {
    function calculate() {
      if (!engagement && !wedding) return;

      const now = Date.now();
      const engStart = engagement ? new Date(engagement.startAt).getTime() : 0;
      const wedStart = wedding ? new Date(wedding.startAt).getTime() : 0;
      const wedEnd = wedding ? new Date(wedding.endAt).getTime() : 0;

      // Determine auto state
      let autoState = 'before_engagement';
      let autoFeatured = engagement;
      let targetTimestamp = engStart;
      let title = 'Counting down to our engagement';
      let isToday = false;

      if (now < engStart) {
        autoState = 'before_engagement';
        autoFeatured = engagement;
        targetTimestamp = engStart;
        title = 'Counting down to our engagement';
      } else if (now >= engStart && now < wedStart) {
        autoState = 'before_wedding';
        autoFeatured = wedding;
        targetTimestamp = wedStart;
        title = 'The next chapter begins';
      } else if (now >= wedStart && now <= wedEnd) {
        autoState = 'during_wedding';
        autoFeatured = wedding;
        targetTimestamp = null;
        title = 'Today is the Date';
        isToday = true;
      } else {
        autoState = 'post_wedding';
        autoFeatured = wedding;
        targetTimestamp = null;
        title = 'Today is the Date';
        isToday = true;
      }

      // Check if user manually switched tab
      let target = targetTimestamp;
      let displayedFeatured = autoFeatured;

      if (activeTab === 'engagement' && engagement) {
        displayedFeatured = engagement;
        target = engStart;
        title = 'Counting down to our engagement';
        isToday = false;
      } else if (activeTab === 'wedding' && wedding) {
        displayedFeatured = wedding;
        if (now < wedStart) {
          target = wedStart;
          title = 'Counting the Days to Holy Matrimony';
          isToday = false;
        } else {
          target = null;
          title = 'Today is the Date';
          isToday = true;
        }
      }

      if (isToday || !target) {
        setTimeLeft({
          days: '00',
          hours: '00',
          minutes: '00',
          seconds: '00',
          state: autoState,
          statusText: 'Today is the Date',
          countdownTitle: 'Today is the Date',
          featuredEvent: displayedFeatured,
          isToday: true,
        });
        return;
      }

      const diff = Math.max(0, target - now);
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({
        days: String(d).padStart(2, '0'),
        hours: String(h).padStart(2, '0'),
        minutes: String(m).padStart(2, '0'),
        seconds: String(s).padStart(2, '0'),
        state: autoState,
        statusText: autoState === 'before_engagement' ? 'Until We Celebrate' : 'Counting the Days to Holy Matrimony',
        countdownTitle: title,
        featuredEvent: displayedFeatured,
        isToday: false,
      });
    }

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [events, engagement, wedding, activeTab]);

  return {
    ...timeLeft,
    activeTab,
    setActiveTab,
    engagement,
    wedding,
  };
}
