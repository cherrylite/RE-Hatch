import { Language, TranslationDictionary } from "../types";

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    appTitle: "Odia Calculator",
    appSubtitle: "Simple offline calculator with recent history",
    displayLabel: "Display",
    historyTitle: "Recent history",
    historyEmpty: "No calculations yet",
    historyReuse: "Tap any entry to reuse the result",
    historyClear: "Clear history",
    languageLabel: "Language",
    languageEnglish: "English",
    languageOdia: "Odia",
    showHistory: "Show",
    hideHistory: "Hide",
    errorInvalid: "Invalid calculation",
    errorDivideByZero: "Cannot divide by zero",
    readyMessage: "Ready for your next calculation",
    recentBadge: "Recent",
  },
  or: {
    appTitle: "ଓଡ଼ିଆ କ୍ୟାଲକୁଲେଟର",
    appSubtitle: "ସରଳ ଅଫଲାଇନ କ୍ୟାଲକୁଲେଟର ସହିତ ସମ୍ପ୍ରତି ଇତିହାସ",
    displayLabel: "ଡିସ୍ପ୍ଲେ",
    historyTitle: "ସମ୍ପ୍ରତି ଇତିହାସ",
    historyEmpty: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଗଣନା ନାହିଁ",
    historyReuse: "ଫଳାଫଳ ପୁଣି ବ୍ୟବହାର କରିବାକୁ ଏଣ୍ଟ୍ରିକୁ ଟାପ୍ କରନ୍ତୁ",
    historyClear: "ଇତିହାସ ସଫା କରନ୍ତୁ",
    languageLabel: "ଭାଷା",
    languageEnglish: "English",
    languageOdia: "ଓଡ଼ିଆ",
    showHistory: "ଦେଖାନ୍ତୁ",
    hideHistory: "ଲୁଚାନ୍ତୁ",
    errorInvalid: "ଗଣନା ଅବୈଧ",
    errorDivideByZero: "ଶୂନ୍ୟରେ ଭାଗ କରିହେବ ନାହିଁ",
    readyMessage: "ପରବର୍ତ୍ତୀ ଗଣନା ପାଇଁ ପ୍ରସ୍ତୁତ",
    recentBadge: "ସମ୍ପ୍ରତି",
  },
};

export const getTranslations = (language: Language) => translations[language];
