export enum TimeOfDay {
  MORNING = 'MORNING',
  NIGHT = 'NIGHT',
}

export enum AppMode {
  DAILY = 'DAILY', // Represents the "Free/Scalable" tier
  CUSTOM = 'CUSTOM', // Represents the "Premium/Exclusive" tier
}

export interface ReflectionData {
  title: string;
  verse: string;
  reference: string;
  devotional: string;
  practicalApplication: string;
}

export interface GeneratedContent {
  imageBase64: string;
  textData: ReflectionData;
}
