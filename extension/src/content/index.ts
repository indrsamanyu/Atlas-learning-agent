// Message listener to respond to the popup requesting metadata
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'GET_METADATA') {
    const metadata = scrapeMetadata();
    sendResponse(metadata);
  }
  return true;
});

function scrapeMetadata() {
  const url = window.location.href;
  const hostname = window.location.hostname;
  let title = document.title;
  let type = 'ARTICLE';
  let difficulty = null;
  let items: any[] = [];

  if (hostname.includes('youtube.com')) {
    type = 'YOUTUBE';
    title = title.replace(/\s*-\s*YouTube$/, '');
    
    if (url.includes('/playlist') || url.includes('list=')) {
      type = 'PLAYLIST';
      
      // Try to find the playlist title on the page
      const titleEl = document.querySelector('yt-dynamic-text-view-model') || 
                      document.querySelector('.ytd-playlist-sidebar-primary-info-renderer h1') ||
                      document.querySelector('ytd-playlist-panel-renderer .title');
      if (titleEl && titleEl.textContent) {
        title = titleEl.textContent.trim();
      }

      // Extract all video items in the playlist using heading-based search
      const titleAnchors = document.querySelectorAll('h3 a[href*="/watch"], h4 a[href*="/watch"], a#video-title');
      
      let foundItems = Array.from(titleAnchors).map(a => {
        // YouTube sometimes nests spans with hidden text, but the main visible text is the title
        // We can just grab the textContent and clean up extra whitespace
        let title = a.textContent?.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim() || '';
        let url = a.getAttribute('href') || '';
        return { title, url };
      });

      // Extreme fallback: find any anchor with a watch link that contains text longer than a timestamp
      if (foundItems.length === 0 || foundItems.every(i => !i.url)) {
        const allWatchLinks = document.querySelectorAll('a[href*="/watch?v="]');
        foundItems = Array.from(allWatchLinks).map(a => ({
          title: a.textContent?.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim() || '',
          url: a.getAttribute('href') || ''
        })).filter(i => i.title.length > 10); // Timestamps are short, titles are long
      }

      // Deduplicate and clean URLs
      const uniqueItems = new Map();
      foundItems.forEach(item => {
        if (item.url && item.url.includes('/watch?v=') && item.title && item.title.length > 2) {
           const cleanUrl = 'https://www.youtube.com' + item.url.split('&list')[0].split('&index')[0].split('&t=')[0];
           if (!uniqueItems.has(cleanUrl)) {
             uniqueItems.set(cleanUrl, { title: item.title, url: cleanUrl });
           }
        }
      });
      
      items = Array.from(uniqueItems.values());
    }
  } 
  else if (hostname.includes('leetcode.com')) {
    type = 'LEETCODE';
    title = title.replace(/\s*-\s*LeetCode$/, '');

    const easyTag = document.querySelector('.text-difficulty-easy');
    const mediumTag = document.querySelector('.text-difficulty-medium');
    const hardTag = document.querySelector('.text-difficulty-hard');
    
    if (easyTag) difficulty = 'EASY';
    else if (mediumTag) difficulty = 'MEDIUM';
    else if (hardTag) difficulty = 'HARD';
  }
  else if (hostname.includes('chatgpt.com') || hostname.includes('claude.ai')) {
    type = 'AI_CHAT';
  }

  return { title, url, type, difficulty, items };
}
