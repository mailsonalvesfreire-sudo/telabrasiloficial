
import React, { createContext, useState, ReactNode } from 'react';

// Interfaces for structured settings
interface HomePageSettings {
    headline: string;
    subheadline: string;
}

interface FooterSettings {
  companyName: string;
  address: string;
  cnpj: string;
  email: string;
  phones: string;
  socials: {
    facebook: string;
    twitter: string;
    instagram: string;
  };
  copyrightText: string;
}

interface WhatsAppSettings {
  number: string;
  message: string;
}

interface HowItWorksSettings {
    deviceImageUrl: string;
    logoUrl: string;
    text: string;
}

interface PaymentGatewaySettings {
    mercadoPago: {
        publicKey: string;
        accessToken: string;
    },
    pagSeguro: {
        email: string;
        token: string;
    },
    infinitePay: {
        apiKey: string;
        apiSecret: string;
    }
}

export interface PaymentGatewayNames {
    mercadoPago: string;
    pagSeguro: string;
    infinitePay: string;
}

interface IptvSettings {
    loginBackgroundUrl: string;
    loginLogoUrl: string;
    playerSectionBackgroundUrl: string;
    watchOnTvImageUrl: string;
    watchOnTvHeadline: string;
    watchOnTvSubheadline: string;
}

export interface SmtpSettings {
  host: string;
  port: string;
  username: string;
  password: string;
  encryption: 'none' | 'ssl' | 'tls';
  fromEmail: string;
}

// Main settings interface
export interface AppSettings {
  siteLogoUrl: string;
  adminPassword: string;
  homePage: HomePageSettings;
  footer: FooterSettings;
  whatsapp: WhatsAppSettings;
  howItWorks: HowItWorksSettings;
  paymentGateway: PaymentGatewaySettings;
  paymentGatewayNames: PaymentGatewayNames;
  iptv: IptvSettings;
  smtp: SmtpSettings;
}

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (newSettings: AppSettings) => void;
}

export const SettingsContext = createContext<SettingsContextType | null>(null);

const STORAGE_KEY = 'fortune_play_settings';

// Default settings provide a fallback and initial structure
const defaultSettings: AppSettings = {
  siteLogoUrl: '',
  adminPassword: 'admin',
  homePage: {
    headline: 'Tv ao vivo, novelas e mais',
    subheadline: 'assista nossos canais ao vivo, confira a programação e assine nossa plataforma de conteúdos',
  },
  footer: {
    companyName: 'Telabrasil IPTV',
    address: 'Av. Brasil, 123, São Paulo - SP',
    cnpj: '00.000.000/0001-00',
    email: 'contato@telabrasil.com',
    phones: '(11) 98765-4321',
    socials: {
      facebook: '#',
      twitter: '#',
      instagram: '#',
    },
    copyrightText: `© ${new Date().getFullYear()} Telabrasil IPTV. Todos os direitos reservados.`,
  },
  whatsapp: {
    number: '5511999999999',
    message: 'Olá! Vi seu site da Telabrasil IPTV e gostaria de mais informações.',
  },
  howItWorks: {
    deviceImageUrl: 'https://images.vexels.com/media/users/3/215444/isolated/preview/65538324a3561993478914d7a58e6e3c-smart-tv-tela-plana.png',
    logoUrl: 'https://i.imgur.com/example-logo.png', // Placeholder
    text: 'Com a Telabrasil IPTV, você pode assistir aos seus canais favoritos na TV, celular ou computador, com alta qualidade de imagem e total liberdade de onde estiver.'
  },
  paymentGateway: {
      mercadoPago: {
          publicKey: '',
          accessToken: '',
      },
      pagSeguro: {
          email: '',
          token: ''
      },
      infinitePay: {
          apiKey: '',
          apiSecret: ''
      }
  },
  paymentGatewayNames: {
      mercadoPago: 'Mercado Pago',
      pagSeguro: 'PagSeguro',
      infinitePay: 'InfinitePay'
  },
  iptv: {
      loginBackgroundUrl: '',
      loginLogoUrl: '',
      playerSectionBackgroundUrl: '',
      watchOnTvImageUrl: 'https://images.vexels.com/media/users/3/215444/isolated/preview/65538324a3561993478914d7a58e6e3c-smart-tv-tela-plana.png',
      watchOnTvHeadline: 'Assista também na sua TV!',
      watchOnTvSubheadline: 'Peça seu acesso para Smart TV, TV Box ou Chromecast e aproveite nosso conteúdo na tela grande. Entre em contato para saber mais!',
  },
  smtp: {
    host: '',
    port: '587',
    username: '',
    password: '',
    encryption: 'tls',
    fromEmail: ''
  }
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const storedSettings = localStorage.getItem(STORAGE_KEY);
      if (storedSettings) {
        // Merge stored settings with defaults to prevent crashes if new keys are added
        const parsed = JSON.parse(storedSettings);
        // Deep merge for nested objects
        return {
            ...defaultSettings,
            ...parsed,
            homePage: { ...defaultSettings.homePage, ...parsed.homePage },
            footer: { ...defaultSettings.footer, ...parsed.footer },
            whatsapp: { ...defaultSettings.whatsapp, ...parsed.whatsapp },
            howItWorks: { ...defaultSettings.howItWorks, ...parsed.howItWorks },
            paymentGateway: { ...defaultSettings.paymentGateway, ...parsed.paymentGateway },
            paymentGatewayNames: { ...defaultSettings.paymentGatewayNames, ...parsed.paymentGatewayNames },
            iptv: { ...defaultSettings.iptv, ...parsed.iptv },
            smtp: { ...defaultSettings.smtp, ...parsed.smtp },
        };
      }
      return defaultSettings;
    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
      return defaultSettings;
    }
  });

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};
