import { createContext, useContext } from 'react';

/*
  Whether the content is in the visible panel of a StackedTabPanels (components/bento.tsx).
  Hidden panels stay mounted, so anything that animates on its own (such as a carousel's autoplay)
  reads this to stay still while nobody can see it. Content outside tab panels is always active.
*/
export const TabPanelActiveContext = createContext(true);

export function useTabPanelActive() {
  return useContext(TabPanelActiveContext);
}
