export type NicheOption =
  | 'servicios_coaches_b2b'
  | 'ecommerce_producto'
  | 'marca_personal'
  | 'negocio_local';

export type AccountSizeOption = '0_to_10k' | '10k_to_50k' | '50k_plus';

export type CtaMechanismOption = 'comment_to_dm' | 'link_bio';

export type ContentFormat =
  | 'Reel'
  | 'Carrusel 4:5'
  | 'Stories'
  | 'Trial Reel'
  | 'Reset';

export type ContentStatus = 'Pendiente' | 'Aprobado' | 'Publicado';

export interface ContentPillar {
  id: string;
  name: string;
  percentage: number;
  default_format: ContentFormat;
  objective: string;
  color: string;
}

export interface BrandConfig {
  client_id: string;
  updated_at?: string;
  identity: {
    ig_handle: string;
    display_name: string;
    niche: NicheOption;
    account_size: AccountSizeOption;
    timezone: string;
    telegram_chat_id: string;
  };
  brand_context: {
    bio_promise: string;
    tone_of_voice: string[];
    forbidden_claims: string[];
    jobs_to_be_done: [string, string, string];
    main_objections: [string, string];
    main_offer: string;
    cta_mechanism: CtaMechanismOption;
    dm_keywords: string[];
  };
  cadence_and_pillars: {
    weekly_feed_frequency: 3 | 4 | 5;
    preferred_days: string[];
    trial_reels_per_week: number;
    stories_reset_day: string;
    batch_video_scripts_day: string;
    pillars: [ContentPillar, ContentPillar, ContentPillar, ContentPillar];
  };
  visual_brand_kit: {
    colors: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      text: string;
    };
    typography: {
      headings: string;
      body: string;
    };
  };
  knowledge_base?: {
    key_topics: string[];
    raw_knowledge_notes?: string;
  };
}

export interface GridItem {
  id: string;
  date: string; // YYYY-MM-DD
  day_name?: string;
  suggested_time: string;
  pillar: string;
  format: ContentFormat;
  topic: string;
  hook_3s: string;
  cta_keyword: string;
  status: ContentStatus;
  script_or_slides: string[] | string;
  caption: string;
  hashtags: string[];
}

export interface MonthlyGrid {
  client_id: string;
  month: string;
  updated_at?: string;
  items: GridItem[];
}

export interface SessionUser {
  email: string;
  clientId: string;
  displayName: string;
}
