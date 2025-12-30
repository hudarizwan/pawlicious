// ===================================
// Pawlicious - JavaScript Functionality
// ===================================

// Shopping Cart State
let cart = [];

// DOM Elements
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartClose = document.getElementById('cartClose');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');

// ===================================
// Cart Functions
// ===================================

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('pawlicious-cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('pawlicious-cart', JSON.stringify(cart));
}

// Add item to cart
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id && item.frequency === product.frequency);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showCartNotification();
}

// Remove item from cart
function removeFromCart(productId, frequency) {
    cart = cart.filter(item => !(item.id === productId && item.frequency === frequency));
    saveCart();
    updateCartUI();
}

// Update item quantity
function updateQuantity(productId, frequency, change) {
    const item = cart.find(item => item.id === productId && item.frequency === frequency);

    if (item) {
        item.quantity += change;

        if (item.quantity <= 0) {
            removeFromCart(productId, frequency);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Calculate cart total
function calculateTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Update cart UI
function updateCartUI() {
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items display
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(item => {
            const frequencyLabel = item.type === 'subscription' ? ` (${item.frequency})` : '';
            const priceLabel = item.type === 'subscription' ? `/${item.frequency === 'weekly' ? 'week' : 'month'}` : '';

            return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}${frequencyLabel}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}${priceLabel}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.frequency || ''}', -1)">-</button>
                        <span class="cart-item-qty">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.frequency || ''}', 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart(${item.id}, '${item.frequency || ''}')">Remove</button>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }

    // Update total
    cartTotal.textContent = `$${calculateTotal().toFixed(2)}`;
}

// Show cart notification
function showCartNotification() {
    // Simple animation feedback
    cartBtn.style.transform = 'scale(1.1)';
    setTimeout(() => {
        cartBtn.style.transform = 'scale(1)';
    }, 200);
}

// Toggle cart sidebar
function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartBackdrop.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('active') ? 'hidden' : '';
}

// ===================================
// Product Filtering
// ===================================

const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Get filter value
        const filter = button.getAttribute('data-filter');

        // Filter products
        productCards.forEach(card => {
            const category = card.getAttribute('data-category');

            if (filter === 'all' || category === filter) {
                card.classList.remove('hidden');
                card.style.animation = 'fadeInUp 0.5s ease';
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ===================================
// Add to Cart Event Listeners
// ===================================

document.querySelectorAll('.btn-add-cart').forEach(button => {
    button.addEventListener('click', (e) => {
        const productData = JSON.parse(e.target.getAttribute('data-product'));

        // If it's a subscription, get the selected frequency
        if (productData.type === 'subscription') {
            const card = e.target.closest('.subscription-card');
            const selectedRadio = card.querySelector('input[type="radio"]:checked');

            if (selectedRadio) {
                const frequency = selectedRadio.value;
                const priceText = selectedRadio.parentElement.querySelector('.option-price').textContent;
                const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));

                productData.frequency = frequency;
                productData.price = price;
            }
        }

        addToCart(productData);
    });
});

// ===================================
// Cart Toggle Event Listeners
// ===================================

cartBtn.addEventListener('click', toggleCart);
cartClose.addEventListener('click', toggleCart);
cartBackdrop.addEventListener('click', toggleCart);

// ===================================
// Smooth Scrolling
// ===================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));

        if (target) {
            const offset = 80; // Account for fixed navbar
            const targetPosition = target.offsetTop - offset;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            // Close cart if open
            if (cartSidebar.classList.contains('active')) {
                toggleCart();
            }
        }
    });
});

// ===================================
// Scroll Animations
// ===================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe elements for scroll animation
document.querySelectorAll('.feature-card, .product-card, .birthday-card, .cake-card').forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
});

// ===================================
// Navbar Scroll Effect
// ===================================

let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
    }

    lastScroll = currentScroll;
});

// ===================================
// Checkout Button Handler
// ===================================

document.querySelector('.btn-checkout').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Your cart is empty! Add some products first.');
        return;
    }

    // In a real application, this would redirect to a checkout page
    alert(`Thank you for your order!\n\nTotal: $${calculateTotal().toFixed(2)}\n\nThis is a demo. In production, this would process your payment.`);

    // Clear cart after "checkout"
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart();
});

// ===================================
// Initialize
// ===================================

// Load cart on page load
loadCart();

// Add fade-in animation keyframe
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);

console.log('🐾 Pawlicious website loaded successfully!');
