import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Image, 
  RefreshCw, 
  TrendingUp, 
  Scissors, 
  Palette, 
  Maximize, 
  Folder, 
  Search, 
  Star, 
  Smartphone, 
  Shield, 
  Camera, 
  Video, 
  Award, 
  Flame, 
  BarChart, 
  Zap, 
  Grid, 
  Share2,
  Sparkles
} from 'lucide-react';
import { ProgramConfig, FeatureItem } from '../../types';

interface ProgramFeaturesProps {
  program: ProgramConfig;
}

export const ProgramFeatures: React.FC<ProgramFeaturesProps> = ({ program }) => {
  const getIcon = (name?: string) => {
    switch (name) {
      case 'CheckCircle2': return <CheckCircle2 className="w-5 h-5 text-indigo-600" />;
      case 'Image': return <Image className="w-5 h-5 text-indigo-600" />;
      case 'RefreshCw': return <RefreshCw className="w-5 h-5 text-indigo-600" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-indigo-600" />;
      case 'Scissors': return <Scissors className="w-5 h-5 text-indigo-600" />;
      case 'Palette': return <Palette className="w-5 h-5 text-indigo-600" />;
      case 'Maximize': return <Maximize className="w-5 h-5 text-indigo-600" />;
      case 'Folder': return <Folder className="w-5 h-5 text-indigo-600" />;
      case 'Search': return <Search className="w-5 h-5 text-indigo-600" />;
      case 'Star': return <Star className="w-5 h-5 text-indigo-600" />;
      case 'Smartphone': return <Smartphone className="w-5 h-5 text-indigo-600" />;
      case 'Shield': return <Shield className="w-5 h-5 text-indigo-600" />;
      case 'Camera': return <Camera className="w-5 h-5 text-indigo-600" />;
      case 'Video': return <Video className="w-5 h-5 text-indigo-600" />;
      case 'Award': return <Award className="w-5 h-5 text-indigo-600" />;
      case 'Flame': return <Flame className="w-5 h-5 text-indigo-600" />;
      case 'BarChart': return <BarChart className="w-5 h-5 text-indigo-600" />;
      case 'Zap': return <Zap className="w-5 h-5 text-indigo-600" />;
      case 'Grid': return <Grid className="w-5 h-5 text-indigo-600" />;
      case 'Share2': return <Share2 className="w-5 h-5 text-indigo-600" />;
      default: return <Sparkles className="w-5 h-5 text-indigo-600" />;
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-slate-50/60 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            <span>Core Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Key Features & Tool Capabilities
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            The most impactful features that power daily operations with {program.name}.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {program.features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center">
                    {getIcon(feature.icon)}
                  </div>
                  {feature.highlight && (
                    <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100/80">
                      {feature.highlight}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
