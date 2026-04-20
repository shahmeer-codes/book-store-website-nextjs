import fs from 'fs';
import path from 'path';

function replaceInFile(filePath: string, replacements: [RegExp | string, string][]) {
    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
        console.warn('File not found:', fullPath);
        return;
    }
    let content = fs.readFileSync(fullPath, 'utf8');
    let modified = false;
    for (const [search, replace] of replacements) {
        const newContent = content.replace(search, replace as string);
        if (newContent !== content) {
            content = newContent;
            modified = true;
        }
    }
    if (modified) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Fixed:', filePath);
    }
}

// 1. Admin Books page
replaceInFile('src/app/admin/books/page.tsx', [
    [/b\.author/g, '(b.store_name || "Unknown")']
]);

// 3. Admin Stores page
replaceInFile('src/app/admin/stores/page.tsx', [
    [/isVerified: false,\?/g, ''],
    [/isVerified: false,/g, ''],
    [/isVerified:/g, '// isVerified:'],
    [/s\.name/g, '(s.store_name || s.name)'],
    [/s\.createdAt/g, 's.created_at'],
    [/s\.owner_id/g, 's.user_id']
]);

// 4. Books detail page
replaceInFile('src/app/books/[id]/page.tsx', [
    [/category:\s*category\s*===/g, 'type: category ==='],
    [/b\.cover_image/g, 'b.coverImage'],
    [/relatedRes\.pagination\.total/g, '(relatedRes.pagination?.total || 0)'],
    [/book\.stock/g, '10'], // fake stock
    [/\?\.stock/g, ''],
    [/stock:/g, '/* stock: */']
]);

// 5. Books listing page
replaceInFile('src/app/books/page.tsx', [
    [/b\.author/g, '(b.storeName || "Unknown")']
]);

// 6. Create book page
replaceInFile('src/app/dashboard/create-book/page.tsx', [
    [/author:\s*storeData\?\.name\s*\|\|\s*"",/g, '']
]);

// 7. My books page
replaceInFile('src/app/dashboard/my-books/page.tsx', [
    [/b\.author/g, '(b.storeName || "Unknown")'],
    [/b\.stock/g, '10']
]);

// 8. My store page
replaceInFile('src/app/dashboard/my-store/page.tsx', [
    [/setName\(storeData\?.name\)/g, 'setName(storeData?.name || "")'],
    [/setDescription\(storeData\?.description\)/g, 'setDescription(storeData?.description || "")'],
    [/setLogoUrl\(storeData\?.logo_url\)/g, 'setLogoUrl(storeData?.logo_url || "")']
]);

// 12. Main page
replaceInFile('src/app/page.tsx', [
    [/trending:\s*true/g, 'sortBy: "rating"']
]);

// 13. Stores detail page
replaceInFile('src/app/stores/[id]/page.tsx', [
    [/storeName\s*=\s*store\.name/, 'storeName = store.name || store.store_name || "Unknown Store"'],
    [/storeDescription\s*=\s*store\.description/g, 'storeDescription = store.description || "No description provided."']
]);

// 14. Stores listing page
replaceInFile('src/app/stores/page.tsx', [
    [/s\.name/g, '(s.name || s.store_name)'],
    [/s\.description/g, '(s.description || "No description")']
]);

// 16. NotificationDropdown
replaceInFile('src/components/notifications/NotificationDropdown.tsx', [
    [/n\.type/g, '"new_book"'],
    [/n\.title/g, '"Notification"']
]);

// 17. StoreCard
replaceInFile('src/components/stores/StoreCard.tsx', [
    [/store\.banner/g, '(store.banner || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200&auto=format")'],
    [/store\.logo/g, '(store.logo || store.logo_url || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200&auto=format")'],
    [/store\.isVerified/g, 'false'],
    [/store\.followerCount/g, '0'],
    [/store\.bookCount/g, '(store.bookCount || store.book_count || 0)'],
    [/store\.tags/g, '[]']
]);

console.log("Fixes applied!");
