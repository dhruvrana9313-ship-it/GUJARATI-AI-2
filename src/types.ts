/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum InputType {
  TEXT = 'text',
  VOICE = 'voice',
}

export interface TranslationHistoryItem {
  id: string;
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  inputType: InputType;
  timestamp: string;
}

export interface TranslationResult {
  translatedText: string;
  sourceLanguage: string;
}
