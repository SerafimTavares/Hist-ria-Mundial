
export interface Episode {
  id: string;
  title: string;
  topic: string;
  content: string;
  timestamp: number;
  audioBlob?: Blob;
}

export enum VoiceName {
  FENRIR = 'Fenrir',
  KORE = 'Kore',
  PUCK = 'Puck',
  CHARON = 'Charon',
  ZEPHYR = 'Zephyr'
}

export interface PodcastGenerationResult {
  title: string;
  script: string;
}
