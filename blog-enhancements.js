/**
 * Blog Enhancements Module for Pavan Digital Service
 * - Reading Time Estimator
 * - 1-Click Social Sharing (WhatsApp, Twitter/X, Facebook, LinkedIn, Native/Copy Link)
 * - Real-time Like / Clap Reactions synced with Firestore
 * - Related Articles Recommendation
 */

import { db, auth } from './auth.js';
import { 
    doc, 
    getDoc, 
    setDoc, 
    updateDoc, 
    increment, 
    onSnapshot 
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

const BLOG_POSTS_DATA = [
    {
        id: 'blog-post-1',
        url: 'blog-post-1.html',
        title: 'भारतीय राजनीती में सुधार',
        excerpt: 'भारतीय राजनीति में पार्टियों का वर्चस्व, धनबल और करप्शन के खिलाफ 1 करोड़ निर्दलीय उम्मीदवारों का विजन।',
        image: 'src/assets/images/politics_reform_1794570266533.jpg',
        date: 'Last updated: November 13, 2026'
    },
    {
        id: 'blog-post-2',
        url: 'blog-2.html',
        title: 'भारत की शिक्षा व्यावस्था और उसमे सुधार',
        excerpt: 'भारत की वर्तमान शिक्षा प्रणाली में बदलाव, डिग्रियों के बजाय स्किल्स और रोजगार उन्मुख शिक्षा की आवश्यकता।',
        image: 'src/assets/images/skill_education_1794570268151.jpg',
        date: 'Last updated: November 13, 2026'
    },
    {
        id: 'blog-post-3',
        url: 'blog-3.html',
        title: 'विकसित भारत',
        excerpt: 'कर्ज के जाल और आर्थिक चुनौतियों से निकलकर कैसे बनेगा वास्तव में विकसित और आत्मनिर्भर भारत।',
        image: 'src/assets/images/viksit_bharat_1794570312771.jpg',
        date: 'Last updated: November 13, 2026',
        category: 'vision'
    },
    {
        id: 'blog-post-4',
        url: 'blog-4.html',
        title: 'सरकारी फॉर्म के लिए फोटो 50KB और सिग्नेचर 20KB में कैसे बनाएं?',
        excerpt: 'SSC, MPPSC, Vyapam और Railway फॉर्म के लिए मोबाइल से फोटो 20KB-50KB और सिग्नेचर 10KB-20KB रिसाइज़ करने की आसान गाइड।',
        image: 'src/assets/images/photo_resizer_guide_1796709215751.jpg',
        date: 'Last updated: December 07, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-5',
        url: 'blog-5.html',
        title: 'Fresher के लिए सही और प्रोफेशनल Resume कैसे बनाएं?',
        excerpt: 'पहली नौकरी के लिए असरदार A4 Resume बनाने का सही फॉर्मेट, Career Objective, Skills और फ्री PDF टूल।',
        image: 'src/assets/images/fresher_resume_guide_1796709216589.jpg',
        date: 'Last updated: December 07, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-6',
        url: 'blog-6.html',
        title: 'MP Online और CSC डिजिटल सेवा केंद्र की मुख्य सेवाएं व डॉक्यूमेंट लिस्ट',
        excerpt: 'समग्र e-KYC, आयुष्मान कार्ड, आय-जाति-निवास प्रमाण पत्र और ऑनलाइन परीक्षा फॉर्म के ज़रूरी डॉक्यूमेंट्स की पूरी जानकारी।',
        image: 'src/assets/images/mponline_csc_guide_1796709217018.jpg',
        date: 'Last updated: December 07, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-7',
        url: 'blog-7.html',
        title: 'MP CPCT परीक्षा में 30 WPM English और 20 WPM Hindi Typing Speed कैसे पाएं?',
        excerpt: '30 दिन का प्रैक्टिकल टाइपिंग प्लान, Gross व Net WPM का अंतर और CPCT/SSC में 95% Accuracy पाने के टिप्स।',
        image: 'src/assets/images/cpct_typing_guide_1797255827586.jpg',
        date: 'Last updated: December 14, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-8',
        url: 'blog-8.html',
        title: 'समग्र e-KYC (Samagra Aadhaar e-KYC) घर बैठे ऑनलाइन कैसे करें?',
        excerpt: 'MP समग्र पोर्टल पर मोबाइल से आधार e-KYC, भूमि खसरा लिंक और स्टेटस जांचने की पूरी स्टेप-बाय-स्टेप गाइड।',
        image: 'src/assets/images/samagra_ekyc_guide_1797255828403.jpg',
        date: 'Last updated: December 14, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-9',
        url: 'blog-9.html',
        title: 'MP छात्रवृत्ति (MPTAAS) में आधार NPCI / DBT बैंक खाता कैसे लिंक करें?',
        excerpt: 'MPTAAS व Post-Matric छात्रवृत्ति भुगतान अटकने से बचाएं — जानें NPCI Aadhaar Seeding स्टेटस चेक और बैंक प्रक्रिया।',
        image: 'src/assets/images/scholarship_dbt_guide_1797255829103.jpg',
        date: 'Last updated: December 14, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-10',
        url: 'blog-10.html',
        title: 'SSC, MPPSC और MP ESB (Vyapam) फॉर्म रिजेक्ट होने के 7 बड़े कारण व बचाव',
        excerpt: 'फोटो/सिग्नेचर की गलती, एक्सपायर रोजगार पंजीयन और कट-ऑफ आयु की 7 आम गलतियों से अपना फॉर्म बचाएं।',
        image: 'src/assets/images/exam_form_mistakes_1797255829444.jpg',
        date: 'Last updated: December 14, 2026',
        category: 'guide'
    },
    {
        id: 'blog-post-11',
        url: 'blog-11.html',
        title: 'CGPA को Percentage में कैसे बदलें? CBSE, RGPV, AICTE और सभी यूनिवर्सिटी का फॉर्मूला',
        excerpt: 'CBSE, RGPV, AICTE व VTU के आधिकारिक CGPA से Percentage फॉर्मूले, कन्वर्ज़न चार्ट और फ्री ऑनलाइन कैलकुलेटर।',
        image: 'src/assets/images/cgpa_percentage_guide_1797255831377.jpg',
        date: 'Last updated: December 14, 2026',
        category: 'guide'
    }
];

function initBlogEnhancements() {
    const postContainer = document.querySelector('.blog-post-container');
    if (!postContainer) return;

    // Detect current post ID
    const commentsContainer = document.getElementById('blog-comments-container');
    let currentPostId = commentsContainer ? commentsContainer.getAttribute('data-post-id') : null;

    if (!currentPostId) {
        const path = window.location.pathname;
        if (path.includes('blog-2')) currentPostId = 'blog-post-2';
        else if (path.includes('blog-3')) currentPostId = 'blog-post-3';
        else if (path.includes('blog-4')) currentPostId = 'blog-post-4';
        else if (path.includes('blog-5')) currentPostId = 'blog-post-5';
        else if (path.includes('blog-6')) currentPostId = 'blog-post-6';
        else if (path.includes('blog-7')) currentPostId = 'blog-post-7';
        else if (path.includes('blog-8')) currentPostId = 'blog-post-8';
        else if (path.includes('blog-9')) currentPostId = 'blog-post-9';
        else if (path.includes('blog-10')) currentPostId = 'blog-post-10';
        else if (path.includes('blog-11')) currentPostId = 'blog-post-11';
        else currentPostId = 'blog-post-1';
    }

    const currentPost = BLOG_POSTS_DATA.find(p => p.id === currentPostId) || BLOG_POSTS_DATA[0];

    // 1. Reading Time Calculation
    calculateAndDisplayReadingTime(postContainer);

    // 2. Insert Top & Bottom Social Share & Like Bar
    insertShareAndLikeBar(postContainer, currentPostId, currentPost);

    // 3. Insert Related Posts before comments
    insertRelatedPosts(postContainer, currentPostId);

    // 4. Initialize Real-Time Likes
    initPostLikes(currentPostId);
}

// 1. Reading Time
function calculateAndDisplayReadingTime(container) {
    const textContent = container.querySelector('.blog-post-content')?.innerText || container.innerText;
    // Count words (splitting whitespace)
    const words = textContent.trim().split(/\s+/).length;
    // Average reading speed: ~180-200 wpm
    const readingTime = Math.max(1, Math.ceil(words / 180));

    const dateSpan = container.querySelector('.blog-card-date');
    if (dateSpan) {
        const badge = document.createElement('span');
        badge.className = 'reading-time-badge';
        badge.innerHTML = `<i class="far fa-clock"></i> ${readingTime} min read (${readingTime} मिनट का समय)`;
        dateSpan.appendChild(badge);
    }
}

// 2. Share & Like Bar
function insertShareAndLikeBar(container, postId, post) {
    const pageUrl = window.location.href;
    const pageTitle = post.title || document.title;
    const encodedUrl = encodeURIComponent(pageUrl);
    const encodedTitle = encodeURIComponent(`${pageTitle} - Pavan Digital Service Blog`);

    const shareBarHTML = `
        <div class="blog-actions-bar" id="blog-actions-${postId}">
            <div class="blog-like-wrapper">
                <button class="btn-blog-like" id="btn-blog-like" data-post-id="${postId}" aria-label="Like this post">
                    <i class="far fa-heart heart-icon"></i>
                    <span class="like-label">पसंद आया (Like)</span>
                    <span class="like-count" id="like-count-badge">0</span>
                </button>
            </div>

            <div class="blog-share-wrapper">
                <span class="share-label"><i class="fas fa-share-alt"></i> साझा करें (Share):</span>
                <div class="share-buttons">
                    <a href="https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-btn wa-share" title="Share on WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </a>
                    <a href="https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-btn x-share" title="Share on X (Twitter)">
                        <i class="fab fa-x-twitter"></i>
                    </a>
                    <a href="https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-btn fb-share" title="Share on Facebook">
                        <i class="fab fa-facebook-f"></i>
                    </a>
                    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-btn in-share" title="Share on LinkedIn">
                        <i class="fab fa-linkedin-in"></i>
                    </a>
                    <button class="share-btn copy-share" id="btn-copy-post-link" title="Copy Link">
                        <i class="fas fa-link"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Insert after the main content before related posts & comments
    const content = container.querySelector('.blog-post-content');
    if (content) {
        content.insertAdjacentHTML('afterend', shareBarHTML);
    } else {
        container.insertAdjacentHTML('beforeend', shareBarHTML);
    }

    // Attach Copy Link Listener
    const copyBtn = document.getElementById('btn-copy-post-link');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                if (navigator.clipboard) {
                    await navigator.clipboard.writeText(pageUrl);
                } else {
                    const temp = document.createElement('input');
                    temp.value = pageUrl;
                    document.body.appendChild(temp);
                    temp.select();
                    document.execCommand('copy');
                    temp.remove();
                }
                showShareToast('ब्लॉग का लिंक कॉपी हो गया! (Link copied!)');
            } catch (err) {
                showShareToast('लिंक कॉपी किया गया!');
            }
        });
    }
}

// Toast notification
function showShareToast(message) {
    let toast = document.getElementById('share-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'share-toast';
        toast.className = 'share-toast';
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2800);
}

// 3. Related Posts
function insertRelatedPosts(container, currentPostId) {
    const currentPost = BLOG_POSTS_DATA.find(p => p.id === currentPostId);
    const currentCategory = currentPost?.category || 'vision';
    const others = BLOG_POSTS_DATA.filter(p => p.id !== currentPostId);
    const sameCategory = others.filter(p => (p.category || 'vision') === currentCategory);
    const diffCategory = others.filter(p => (p.category || 'vision') !== currentCategory);
    const related = [...sameCategory, ...diffCategory].slice(0, 3);
    if (related.length === 0) return;

    const relatedHTML = `
        <div class="related-posts-section">
            <h3 class="related-posts-title"><i class="fas fa-newspaper"></i> संबंधित ब्लॉग पोस्ट्स (Related Articles)</h3>
            <div class="related-posts-grid">
                ${related.map(p => `
                    <a href="${p.url}" class="related-post-card">
                        <div class="related-post-img-wrap">
                            <img src="${p.image}" alt="${p.title}" class="related-post-img" loading="lazy" />
                        </div>
                        <div class="related-post-info">
                            <span class="related-post-date"><i class="far fa-calendar-alt"></i> ${p.date}</span>
                            <h4 class="related-post-heading">${p.title}</h4>
                            <p class="related-post-excerpt">${p.excerpt.slice(0, 80)}...</p>
                            <span class="related-post-link">पूरा पढ़ें (Read More) <i class="fas fa-arrow-right"></i></span>
                        </div>
                    </a>
                `).join('')}
            </div>
        </div>
    `;

    const commentsWrapper = document.getElementById('blog-comments-container');
    if (commentsWrapper) {
        commentsWrapper.insertAdjacentHTML('beforebegin', relatedHTML);
    } else {
        container.insertAdjacentHTML('beforeend', relatedHTML);
    }
}

// 4. Firestore Real-Time Likes
function initPostLikes(postId) {
    const likeBtn = document.getElementById('btn-blog-like');
    const countBadge = document.getElementById('like-count-badge');
    if (!likeBtn || !countBadge) return;

    const storageKey = `liked_${postId}`;
    let userHasLiked = localStorage.getItem(storageKey) === 'true';

    function updateLikeUI(count, hasLiked) {
        countBadge.textContent = count || 0;
        const icon = likeBtn.querySelector('.heart-icon');
        if (hasLiked) {
            likeBtn.classList.add('liked');
            if (icon) {
                icon.classList.remove('far');
                icon.classList.add('fas');
            }
        } else {
            likeBtn.classList.remove('liked');
            if (icon) {
                icon.classList.remove('fas');
                icon.classList.add('far');
            }
        }
    }

    updateLikeUI(0, userHasLiked);

    const docRef = doc(db, 'likes', postId);

    // Listen for live updates
    onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            updateLikeUI(data.likesCount || 0, userHasLiked);
        } else {
            // Document doesn't exist yet, seed it
            setDoc(docRef, { likesCount: 0, postId: postId }).catch(() => {});
        }
    }, (err) => {
        console.warn('Likes onSnapshot error:', err);
    });

    // Handle Like Toggle
    likeBtn.addEventListener('click', async () => {
        userHasLiked = !userHasLiked;
        localStorage.setItem(storageKey, userHasLiked ? 'true' : 'false');
        
        likeBtn.classList.add('heart-burst');
        setTimeout(() => likeBtn.classList.remove('heart-burst'), 500);

        try {
            const currentSnap = await getDoc(docRef);
            if (!currentSnap.exists()) {
                await setDoc(docRef, { 
                    likesCount: userHasLiked ? 1 : 0, 
                    postId: postId 
                });
            } else {
                await updateDoc(docRef, {
                    likesCount: increment(userHasLiked ? 1 : -1)
                });
            }
        } catch (err) {
            console.error('Error toggling like:', err);
        }
    });
}

// Auto-run when DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBlogEnhancements);
} else {
    initBlogEnhancements();
}
