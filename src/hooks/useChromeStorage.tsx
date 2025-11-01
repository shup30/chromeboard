import { useState, useEffect } from 'react';

export default function useChromeStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue);
  
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.get([key], (result) => {
        if (result[key]) {
          setValue(result[key]);
        }
      });

      const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
        if (changes[key]) {
          setValue(changes[key].newValue);
        }
      };
      chrome.storage.onChanged.addListener(listener);

      return () => chrome.storage.onChanged.removeListener(listener);
    } else {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          setValue(JSON.parse(stored));
        } catch (e) {
          setValue(defaultValue);
        }
      }
    }
  }, [key]);
  
  const setStoredValue = (newValue: T) => {
    setValue(newValue);
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.set({ [key]: newValue });
    } else {
      localStorage.setItem(key, JSON.stringify(newValue));
    }
  };
  
  return { value, setValue: setStoredValue };
}