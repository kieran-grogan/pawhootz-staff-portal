/**
 * Utility to prevent custom element redefinition errors
 * This addresses the "mce-autosize-textarea" custom element conflict
 */

// Store original customElements.define to wrap it
const originalDefine = customElements.define.bind(customElements);

// Override customElements.define to prevent redefinition
customElements.define = function(name: string, constructor: CustomElementConstructor, options?: ElementDefinitionOptions) {
  // Check if the element is already defined
  if (!customElements.get(name)) {
    try {
      originalDefine(name, constructor, options);
    } catch (error) {
      console.warn(`Failed to define custom element '${name}':`, error);
    }
  } else {
    console.warn(`Custom element '${name}' is already defined. Skipping redefinition.`);
  }
};

// Export a function to manually check and define elements if needed
export const safeDefineCustomElement = (
  name: string, 
  constructor: CustomElementConstructor, 
  options?: ElementDefinitionOptions
) => {
  if (!customElements.get(name)) {
    try {
      customElements.define(name, constructor, options);
      return true;
    } catch (error) {
      console.error(`Failed to define custom element '${name}':`, error);
      return false;
    }
  }
  return false; // Already defined
};

export default customElements;
