import React from 'react';
import { motion } from 'framer-motion';
import { User, Briefcase, GraduationCap, Code, FolderOpen, Award, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ColorPicker from '@/components/ColorPicker';

const sections = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'certifications', label: 'Certifications', icon: Award },
];

const templates = [
  { id: 'modern', name: 'Modern', preview: 'Clean and contemporary design' },
  { id: 'classic', name: 'Classic', preview: 'Traditional professional layout' },
  { id: 'creative', name: 'Creative', preview: 'Bold and artistic design' },
];

const Sidebar = ({ 
  activeSection, 
  onSectionChange, 
  selectedTemplate, 
  onTemplateChange,
  customColors,
  onColorsChange 
}) => {
  return (
    <motion.div
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="h-[calc(100vh-80px)] glass-effect border-r border-white/20 p-6 overflow-y-auto"
    >
      <Tabs defaultValue="sections" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="sections">Sections</TabsTrigger>
          <TabsTrigger value="design">Design</TabsTrigger>
        </TabsList>

        <TabsContent value="sections" className="space-y-2">
          <h3 className="font-semibold text-gray-800 mb-4">Resume Sections</h3>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Button
                key={section.id}
                variant={activeSection === section.id ? "default" : "ghost"}
                className={`w-full justify-start space-x-3 h-12 ${
                  activeSection === section.id 
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg' 
                    : 'hover:bg-white/50'
                }`}
                onClick={() => onSectionChange(section.id)}
              >
                <Icon className="w-5 h-5" />
                <span>{section.label}</span>
              </Button>
            );
          })}
        </TabsContent>

        <TabsContent value="design" className="space-y-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Templates</h3>
            <div className="space-y-3">
              {templates.map((template) => (
                <motion.div
                  key={template.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedTemplate === template.id
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-gray-200 bg-white hover:border-violet-300'
                  }`}
                  onClick={() => onTemplateChange(template.id)}
                >
                  <h4 className="font-medium text-gray-800">{template.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{template.preview}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center space-x-2">
              <Palette className="w-5 h-5" />
              <span>Color Scheme</span>
            </h3>
            <ColorPicker
              colors={customColors}
              onColorsChange={onColorsChange}
            />
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
};

export default Sidebar;