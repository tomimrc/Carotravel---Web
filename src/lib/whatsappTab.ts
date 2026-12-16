/**
 * Opens the tab a form will later point at WhatsApp. Must be called
 * synchronously from the submit event, before any await.
 *
 * No `noopener` in the features: with it window.open() always returns null,
 * which left visitors on a blank tab and the enquiry lost. The opener is cut
 * by hand instead.
 */
export function openPendingTab(): Window | null {
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  return tab;
}

/**
 * Sends the pending tab to WhatsApp. If the browser refused to open one
 * (in-app browsers, popups disabled) it navigates this page instead: a second
 * window.open() here would be blocked, and the enquiry matters more than
 * keeping the site open behind it.
 */
export function goToWhatsApp(tab: Window | null, url: string): void {
  if (tab && !tab.closed) {
    tab.location.href = url;
  } else {
    window.location.href = url;
  }
}
