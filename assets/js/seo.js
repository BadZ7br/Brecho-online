/**
 * CORRE BRECHÓ — SEO Helper
 * Gerencia meta tags, schema.org e OG tags para compartilhamento social
 */

(function (global) {
    'use strict';

    function updateMetaTags(metadata) {
        const { title, description, keywords, image, url, type = 'website' } = metadata;

        // Title
        if (title) {
            document.title = title;
            updateOrCreateMeta('og:title', title);
            updateOrCreateMeta('twitter:title', title);
        }

        // Description
        if (description) {
            updateOrCreateMeta('description', description);
            updateOrCreateMeta('og:description', description);
            updateOrCreateMeta('twitter:description', description);
        }

        // Keywords
        if (keywords) {
            updateOrCreateMeta('keywords', keywords);
        }

        // Image
        if (image) {
            updateOrCreateMeta('og:image', image);
            updateOrCreateMeta('twitter:image', image);
        }

        // URL
        if (url) {
            updateOrCreateMeta('og:url', url);
            updateOrCreateMeta('canonical', url, 'link');
        }

        // Type
        updateOrCreateMeta('og:type', type);
    }

    function updateOrCreateMeta(name, content, tagType = 'meta') {
        let element;
        
        if (tagType === 'meta') {
            element = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
            
            if (!element) {
                element = document.createElement('meta');
                if (name.startsWith('og:') || name.startsWith('twitter:')) {
                    element.setAttribute('property', name);
                } else {
                    element.setAttribute('name', name);
                }
                document.head.appendChild(element);
            }
            element.setAttribute('content', content);
        } else if (tagType === 'link') {
            element = document.querySelector(`link[rel="${name}"]`);
            if (!element) {
                element = document.createElement('link');
                element.setAttribute('rel', name);
                document.head.appendChild(element);
            }
            element.setAttribute('href', content);
        }
    }

    function createProductSchema(product, rating = null) {
        const schema = {
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: product.name,
            description: product.description || product.name,
            image: product.image,
            brand: {
                '@type': 'Brand',
                name: 'CORRE BRECHÓ'
            },
            offers: {
                '@type': 'Offer',
                price: product.price.toString(),
                priceCurrency: 'BRL',
                availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
            }
        };

        if (rating) {
            schema.aggregateRating = {
                '@type': 'AggregateRating',
                ratingValue: rating.average.toString(),
                reviewCount: rating.count.toString()
            };
        }

        return schema;
    }

    function createBreadcrumbSchema(items) {
        return {
            '@context': 'https://schema.org/',
            '@type': 'BreadcrumbList',
            itemListElement: items.map((item, idx) => ({
                '@type': 'ListItem',
                position: (idx + 1).toString(),
                name: item.name,
                item: item.url
            }))
        };
    }

    function addSchema(schema) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
    }

    function shareProduct(product, platform = 'share') {
        const text = `Confira este produto no CORRE BRECHÓ: ${product.name} - ${product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;
        const url = window.location.href;

        const shareUrls = {
            twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
            whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`,
            telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
            email: `mailto:?subject=${encodeURIComponent('CORRE BRECHÓ - ' + product.name)}&body=${encodeURIComponent(text + '\n' + url)}`
        };

        if (platform === 'share' && navigator.share) {
            navigator.share({
                title: 'CORRE BRECHÓ',
                text: text,
                url: url
            }).catch(err => console.log('Share cancelled:', err));
        } else if (shareUrls[platform]) {
            window.open(shareUrls[platform], '_blank', 'width=600,height=400');
        }
    }

    global.BrechoSEO = {
        updateMetaTags,
        updateOrCreateMeta,
        createProductSchema,
        createBreadcrumbSchema,
        addSchema,
        shareProduct
    };

})(window);
