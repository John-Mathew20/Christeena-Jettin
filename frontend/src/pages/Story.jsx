import React from 'react';
import { Heart, Sparkles, Coffee, Compass, Church } from 'lucide-react';

export default function Story() {
  const milestones = [
    {
      title: 'First Meeting',
      period: 'Autumn 2021',
      icon: Sparkles,
      story:
        'An unexpected introduction amidst a festive family gathering in Kerala. What began as a courteous greeting quickly revealed an effortless warmth and shared values that neither anticipated.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCebTLoFTNiU38ds3NdsK5Z_09lmeYQSAVpu8WynClWMQyxKG-OkVTXdmniI7MQlQq_wacxlSFJAuE0l7O-XYIsw_8GsaRfzzq7jKRiMBhz0OxlYj-s_brvZQAMz-3NchkJ45yOns0TA3PgGV2c-OkjjUuq98EmBc3rrHl5xjw-sz0izCUmzJdGBIBLudUA5P8LJm83Dr66_pdX8CsjxQe_4Z9ucj3MMiz61CLEXVzqBzSdx7DMuemY',
    },
    {
      title: 'First Conversation',
      period: 'Spring 2022',
      icon: Coffee,
      story:
        'A rainy afternoon over artisanal coffee in Pune turned into five hours of endless storytelling, gentle laughter, and the quiet revelation that distance was no match for genuine companionship.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDCXYpHyew7NjHW4iC0IRGJSeIBz9PqpDJp3mrwyRLL0jisSCEQgR7sw6MVJr1hmZr97c_tZJHf1EbLNOuCN8J42s-1ydGeoQ6RUSLYjCvzgnrhxpD2gS_4YCAUsPU80GYEvdDQwkJTROUvj6ew786Z4Ej9g5EkvATomYhLKc5-TTBlOPozgI_ls2SFC3xgkcnF7bdSvvihmYLOHmv7EUykrsDJLuyAGkyZLOQFdY3BeSWykJqe9eyQ',
    },
    {
      title: 'The Beginning',
      period: 'Summer 2023',
      icon: Compass,
      story:
        'Through quiet journeys, career milestones, and deep prayer, their individual paths seamlessly intertwined into a harmonious partnership rooted in faith, encouragement, and trust.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCNKa2pmsm1esK2IEjCue5ANgD8GvU0oMLtcHczkYw0RzLa48_gc-U5iZv1wxoXkMYmAjYeDSroq5SvffLYF6u4UJ6sQThw3Uemdjmo1a7TxCQKN-iqLc1_6noBTowQU5m8qoPjtSsC7TWKW66EzYXh2q-wYGi_1jtxFfUuULqt8N7vFrb-gLx47DIjRlWd7daocStm1LSasEDuxHWEThjrmvrdC32rqwCg9cRuk-yg7XQTw__swj7y',
    },
    {
      title: 'The Proposal',
      period: 'Winter 2024',
      icon: Heart,
      story:
        'Surrounded by natural twilight and soft candlelight, Jettin asked Christeena to walk with him forever before God and their families. With happy tears and joyous certainty, she said yes.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDt-LwSgrPAmGuJ2qIRGVRdl1sDlL9bnKD94QmxmTHuL7fxcAD61_Xw3MU7Ka7F-J-8B3qd30Fdny23cHa_CiU3d5lMXd5f9O4zWFotazV69OvGq7iAafhtd7RQnvMUI5OOJeLpdPxwJT4apF-doPRdO6U6HVZlwQXysV8vJzyjVQa9pH8BPWHb1MqSECviig-MkXKTDi-Vif2thjjcwNt2rLlijO4lceYcGJi71UAkQ2FltbwLm9OW',
    },
    {
      title: 'Forever',
      period: '2026–2027 & Beyond',
      icon: Church,
      story:
        'Two hearts, one story, one covenant. We eagerly anticipate entering the holy mystery of marriage and sharing this sacred milestone with our beloved family and friends.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCZdvHkVjOTyNF6NO9THxTKLXqCWJGFJQMcZdUoRkYuoUSO2fubRFBSS9X0ojWevIJUCpavgfdITyGe_BkRxqbJXQH9RqguSAU-IbahIWZmEMx9PBD1WWUiAL1rFYboA1Moml-Xqg1Rxm3lx66MMp6mZq6_YsVB14izlWb4u-g7s8XquYPyoe9VGjaTWSqwzPHi4RD6ECDb50ACLMqx2l6_YEcYAZk7e_otZbIIkBTGJkBt-l_cOHKD',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Header */}
      <div className="text-center space-y-4 mb-16">
        <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
          OUR STORY
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-primary font-normal">
          How two lives became one story
        </h1>
        <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-xl mx-auto leading-relaxed">
          A digital scrapbook chronicling quiet beginnings, shared laughter, and the sacred promise that brought us here.
        </p>
      </div>

      {/* Timeline Milestones */}
      <div className="space-y-16 relative">
        {/* Center vertical hairline */}
        <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px bg-outline-variant/60 -translate-x-1/2"></div>

        {milestones.map((milestone, idx) => {
          const isEven = idx % 2 === 0;
          const Icon = milestone.icon;

          return (
            <div
              key={milestone.title}
              className={`flex flex-col md:flex-row items-center gap-8 ${
                isEven ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Image side */}
              <div className="w-full md:w-1/2 flex justify-center">
                <div className="bg-surface-container-lowest p-3 pb-6 rounded-sm shadow-card border border-outline-variant/60 max-w-sm w-full transform hover:scale-[1.02] transition-transform">
                  <div className="aspect-[4/3] bg-surface-container overflow-hidden rounded-sm">
                    <img
                      src={milestone.image}
                      alt={milestone.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-3 text-center">
                    <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-semibold">
                      {milestone.period}
                    </span>
                  </div>
                </div>
              </div>

              {/* Text side */}
              <div className="w-full md:w-1/2 space-y-3 text-center md:text-left px-2">
                <div className="inline-flex items-center space-x-2 text-secondary">
                  <div className="w-8 h-8 rounded-full bg-secondary-container/40 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-secondary" />
                  </div>
                  <span className="text-xs uppercase font-sans tracking-caps font-semibold">
                    {milestone.period}
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-primary font-medium">
                  {milestone.title}
                </h3>

                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {milestone.story}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
