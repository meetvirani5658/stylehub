'use strict';

const cartKey = 'stylehub-cart';
const wishlistKey = 'stylehub-wishlist';

function readStore(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function writeStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getProduct(card) {
    const name = card.querySelector('.card-body .h3')?.textContent.trim() || 'Oupidatat non';
    const price = card.querySelector('.card-body > p')?.textContent.trim() || '₹1000';
    const image = card.querySelector('.card-img')?.getAttribute('src') || 'assets/img/shop_01.jpg';
    return { name, price, image };
}

function showToast(message) {
    let toast = document.querySelector('.stylehub-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'stylehub-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

function updateCartBadge() {
    const count = readStore(cartKey).reduce((total, item) => total + item.qty, 0);
    document.querySelectorAll('.header-cart span').forEach((badge) => {
        badge.textContent = count;
    });
}

function addToCart(product) {
    const cart = readStore(cartKey);
    const existing = cart.find((item) => item.name === product.name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    writeStore(cartKey, cart);
    updateCartBadge();
    showToast(`${product.name} added to cart`);
}

function toggleWishlist(product, button) {
    let wishlist = readStore(wishlistKey);
    const index = wishlist.findIndex((item) => item.name === product.name);
    if (index >= 0) {
        wishlist.splice(index, 1);
        button.classList.remove('active');
        showToast(`${product.name} removed from wishlist`);
    } else {
        wishlist.push(product);
        button.classList.add('active');
        showToast(`${product.name} added to wishlist`);
    }
    writeStore(wishlistKey, wishlist);
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();

    document.querySelectorAll('.product-wap').forEach((card) => {
        const product = getProduct(card);
        const wishlistButton = card.querySelector('.product-overlay li:nth-child(1) a');
        const viewButton = card.querySelector('.product-overlay li:nth-child(2) a');
        const cartButton = card.querySelector('.product-overlay li:nth-child(3) a');

        if (readStore(wishlistKey).some((item) => item.name === product.name)) {
            wishlistButton?.classList.add('active');
        }

        wishlistButton?.addEventListener('click', (event) => {
            event.preventDefault();
            toggleWishlist(product, wishlistButton);
        });

        viewButton?.addEventListener('click', (event) => {
            event.preventDefault();
            const params = new URLSearchParams({
                name: product.name,
                price: product.price,
                image: product.image
            });
            window.location.href = `shop-single.html?${params.toString()}`;
        });

        cartButton?.addEventListener('click', (event) => {
            event.preventDefault();
            addToCart(product);
        });
    });
});