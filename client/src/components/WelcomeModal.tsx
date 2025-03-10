import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useLanguageStore, translations, type Language } from '@/lib/translations'
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

interface WelcomeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ open, onOpenChange }) => {
  const { language, userName, setLanguage, setUserName } = useLanguageStore()
  const t = translations[language]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userName.trim()) {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            {t.welcome}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t.enterName}</Label>
            <Input
              id="name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="bg-gray-700 border-gray-600"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>{t.selectLanguage}</Label>
            <RadioGroup 
              defaultValue={language} 
              onValueChange={(value) => setLanguage(value as Language)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="es" id="es" />
                <Label htmlFor="es">{t.spanish}</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="en" id="en" />
                <Label htmlFor="en">{t.english}</Label>
              </div>
            </RadioGroup>
          </div>
          <Button 
            type="submit" 
            className="w-full"
            disabled={!userName.trim()}
          >
            {t.start}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
