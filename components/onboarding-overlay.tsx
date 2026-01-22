'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Type,
  ImagePlus,
  RotateCcw,
  Download,
} from 'lucide-react';
import { useTranslation } from '@/components/language-provider';

interface OnboardingOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  currentStep: number;
  onNextStep: () => void;
  onPrevStep: () => void;
  onAddText: () => void;
  onAddImage: () => void;
}

const ONBOARDING_STEPS = [
  {
    title: 'Welcome to Mug Designer!',
    description:
      "Let's create your first custom mug design. This quick tour will show you the basics.",
    highlight: null,
    action: null,
  },
  {
    title: '3D Mug View',
    description:
      'This is your mug! Drag to rotate it around and see your design from all angles. Try it now!',
    highlight: 'mug-viewer',
    action: null,
  },
  {
    title: 'Add Text',
    description:
      'Click this button to add text to your mug. You can customize the font, size, and color.',
    highlight: 'add-text-btn',
    action: 'add-text',
  },
  {
    title: 'Add Images',
    description:
      'Use this button to add images or choose from our pre-made shapes and icons.',
    highlight: 'add-image-btn',
    action: 'add-image',
  },
  {
    title: 'Edit Your Design',
    description:
      "Click on any element to select it. You'll see controls to resize, rotate, and customize it.",
    highlight: 'element-controls',
    action: null,
  },
  {
    title: 'Print Layout View',
    description:
      'Switch to this view to see exactly how your design will print. Perfect for precise positioning!',
    highlight: 'print-layout-btn',
    action: null,
  },
  {
    title: 'Export Your Design',
    description:
      "When you're happy with your design, click here to export it for printing. You're all set!",
    highlight: 'export-btn',
    action: null,
  },
];

export function OnboardingOverlay({
  isOpen,
  onClose,
  currentStep,
  onNextStep,
  onPrevStep,
  onAddText,
  onAddImage,
}: OnboardingOverlayProps) {
  const { t } = useTranslation();
  const step = ONBOARDING_STEPS[currentStep];

  const handleAction = () => {
    if (step.action === 'add-text') {
      onAddText();
    } else if (step.action === 'add-image') {
      onAddImage();
    }
    onNextStep();
  };

  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50"
          />

          {/* Highlight overlay */}
          {step.highlight && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 pointer-events-none"
            >
              <div
                className="absolute border-2 border-blue-500 rounded-lg shadow-lg"
                style={{
                  boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.6)',
                }}
                id={`highlight-${step.highlight}`}
              />
            </motion.div>
          )}

          {/* Tutorial card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 bg-white dark:bg-gray-900 rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="ml-2 -mt-1"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex space-x-1">
                {ONBOARDING_STEPS.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === currentStep
                        ? 'bg-blue-500'
                        : index < currentStep
                          ? 'bg-blue-300'
                          : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>

              <div className="flex space-x-2">
                {!isFirstStep && (
                  <Button variant="outline" size="sm" onClick={onPrevStep}>
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                )}

                {step.action ? (
                  <Button size="sm" onClick={handleAction}>
                    {step.action === 'add-text' && (
                      <Type className="h-4 w-4 mr-1" />
                    )}
                    {step.action === 'add-image' && (
                      <ImagePlus className="h-4 w-4 mr-1" />
                    )}
                    Try it!
                  </Button>
                ) : (
                  <Button size="sm" onClick={isLastStep ? onClose : onNextStep}>
                    {isLastStep ? 'Get Started' : 'Next'}
                    {!isLastStep && <ArrowRight className="h-4 w-4 ml-1" />}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
