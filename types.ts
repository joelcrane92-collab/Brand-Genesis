export enum ImageSize {
  Size1K = "1K",
  Size2K = "2K",
  Size4K = "4K"
}

export interface ColorPaletteItem {
  hex: string;
  name: string;
  usage: string;
}

export interface FontPairing {
  headerFont: string;
  bodyFont: string;
  reasoning: string;
}

export interface BrandTextData {
  companyName: string;
  missionSummary: string;
  colors: ColorPaletteItem[];
  fonts: FontPairing;
  logoPrompt: string;
  secondaryMarkPrompt: string;
}

export interface BrandIdentity extends BrandTextData {
  primaryLogoUrl?: string;
  secondaryMarkUrl?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

// Extend Window interface for the AI Studio key selection
declare global {
  // Define the AIStudio interface to merge with the existing definition expected by the environment.
  // The error "Property 'aistudio' must be of type 'AIStudio'" indicates it is already declared.
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
