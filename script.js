const gallery = document.getElementById('gallery');
const loading = document.getElementById('loading');
const reloadBtn = document.getElementById('reload-btn');

let isFetching = false;

async function fetchImages(limit = 10) {
    if (isFetching) return;
    isFetching = true;

    try {
        // Show loading state, but keep existing images if appending
        loading.classList.remove('hidden');

        const response = await fetch(`https://api.thecatapi.com/v1/images/search?limit=${limit}`);
        const data = await response.json();

        // Wait for all images to preload so masonry layout computes smoothly
        await preloadImages(data);
        
        renderGallery(data);

    } catch (error) {
        console.error('Error fetching felines:', error);
        loading.innerHTML = `<p style="color: #ff5252;"><i class="fa-solid fa-triangle-exclamation"></i> Failed to fetch felines. Please try again.</p>`;
    } finally {
        // Hide loading, show gallery area
        loading.classList.add('hidden');
        gallery.classList.remove('hidden');
        isFetching = false;
    }
}

function preloadImages(data) {
    return Promise.all(data.map(cat => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = cat.url;
            img.onload = resolve;
            img.onerror = resolve; // Resolve anyway to not break the whole batch
        });
    }));
}

function renderGallery(images) {
    images.forEach((cat, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        // Stagger entrance animation based on index (modulo 10 for infinite scroll batches)
        item.style.animationDelay = `${(index % 10) * 0.08}s`;

        const img = document.createElement('img');
        img.src = cat.url;
        img.alt = `Random cat`;
        img.loading = "lazy";

        item.appendChild(img);
        gallery.appendChild(item);
    });
}

// Initial fetch on load
fetchImages(20);

// Bind reload button to literally reload the window entirely
reloadBtn.addEventListener('click', () => {
    window.location.reload();
});

// Infinite Scrolling
window.addEventListener('scroll', () => {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    // Fetch more images if we are close to the bottom (1500px threshold for smooth scrolling)
    if (scrollTop + clientHeight >= scrollHeight - 1500) {
        fetchImages(10);
    }
});
