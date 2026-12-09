import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export const ADMIN_TRANSLATIONS = {
  en: {
    // Shared
    brand_name: 'Tero Parbaan',
    operations_desk: 'Operations Desk',
    live_session: 'Live Session',
    view_storefront: 'View Storefront',
    logout: 'Logout',
    saving: 'Saving...',
    loading: 'Loading...',
    refresh: '↻ Refresh',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    remove: 'Remove',
    add: 'Add',
    adding: 'Adding...',
    no_media: 'No media',

    // Login Screen
    login_return: 'Return to Storefront',
    login_restricted: 'Restricted Access',
    login_atelier: 'Boutique Atelier',
    login_title: 'Tero Parbaan Admin Panel',
    login_subtitle: 'Operations Console',
    login_password_label: 'Access Password',
    login_password_placeholder: 'Enter admin password...',
    login_submit: 'Sign In',
    login_verifying: 'Verifying...',
    login_invalid: 'Invalid credentials. Please try again.',
    login_network_err: 'Connection error. Please check your network and try again.',
    login_footer_note: 'Encrypted session • Tero Parbaan',

    // Dashboard Header & Tabs
    dashboard_title: 'Admin Dashboard',
    dashboard_subtitle: 'Manage products, categories, orders, reviews, and store settings',
    tab_products: '📦 Products',
    tab_categories: '🏷️ Categories & Subcategories',
    tab_orders: '📋 Orders',
    tab_reviews: '💬 Customer Reviews',
    tab_settings: '⚙️ Settings',

    // KPI Cards
    kpi_today_label: "Today's Orders",
    kpi_today_sub: 'Placed today',
    kpi_pending_label: 'Pending Orders',
    kpi_pending_sub: 'Awaiting confirmation',
    kpi_revenue_label: 'Total Revenue',
    kpi_revenue_sub: 'Confirmed / Shipped / Delivered',
    kpi_oos_label: 'Out-of-Stock Products',
    kpi_oos_sub: 'Needs restock',

    // Orders Tab
    orders_heading: 'Incoming Orders',
    orders_loading: 'Loading orders...',
    orders_empty: 'No orders yet.',
    order_total_cod: 'Total (COD)',
    order_items_label: 'Ordered Items',
    order_status_label: 'Status:',
    order_call: 'Call',
    order_whatsapp: 'WhatsApp',
    order_confirm_btn: '✓ Confirm Order',
    order_ship_btn: '🚚 Mark Shipped',
    order_deliver_btn: '✓ Mark Delivered',
    order_reject_btn: '✕ Reject',
    order_print_memo: '🖨 Print Memo',
    status_Pending: 'Pending',
    status_Confirmed: 'Confirmed',
    status_Shipped: 'Shipped',
    status_Delivered: 'Delivered',
    status_Rejected: 'Rejected',

    // Products Tab
    products_heading: 'Product Catalog',
    products_clear_all: 'Clear All Test Products',
    products_clearing: 'Clearing...',
    products_clear_confirm: 'Are you sure you want to permanently delete ALL products from the database? This cannot be undone.',
    products_add_btn: '+ Add Product',
    products_new_title: 'New Product',
    products_edit_title: 'Edit Product',
    products_loading: 'Loading products...',
    products_empty: 'No products yet. Add your first product above.',
    products_count_single: 'product in catalog',
    products_count_plural: 'products in catalog',

    // Product Form
    pf_title_en: 'English Name *',
    pf_title_en_ph: 'e.g. Roktojoba Jamdani',
    pf_title_bn: 'Bangla Name',
    pf_title_bn_ph: 'e.g. রক্তজবা জামদানি',
    pf_category: 'Category *',
    pf_add_new_cat: '+ Add New Category',
    pf_new_cat_ph: 'Enter new category name...',
    pf_subcategory: 'Subcategory',
    pf_no_sub: '— None —',
    pf_add_new_sub: '+ Add New Subcategory',
    pf_new_sub_ph: 'Enter new subcategory name...',
    pf_price: 'Regular Price (৳) *',
    pf_discount_price: 'Discount Price (৳)',
    pf_discount_ph: 'Optional',
    pf_fabric: 'Fabric / Quality',
    pf_fabric_ph: 'e.g. 84-count Pure Cotton',
    pf_description: 'Description',
    pf_description_ph: 'Detailed product description...',
    pf_media_label: 'Product Photos & Videos',
    pf_media_hint: 'Upload Photos / Videos from Gallery or Files',
    pf_media_subhint: 'Select multiple images or videos — first item is the Cover photo',
    pf_media_add_more: 'Add Photo / Video',
    pf_media_cover: 'Cover',
    pf_in_stock: 'In Stock',
    pf_show_landing: 'Show on Landing Page Boutique Gallery',
    pf_btn_add: 'Add Product',
    pf_btn_update: 'Update Product',
    pf_btn_uploading: 'Uploading media...',

    // Product Table
    pt_col_media: 'Media',
    pt_col_title: 'Title',
    pt_col_category: 'Category',
    pt_col_price: 'Price ৳',
    pt_col_stock: 'Stock',
    pt_col_landing: 'Landing Page',
    pt_col_actions: 'Actions',
    pt_in_stock: 'In Stock',
    pt_out_of_stock: 'Out of Stock',
    pt_on_landing: 'On Landing Page',
    pt_hidden_landing: 'Hidden',
    pt_show_landing_action: 'Show on Landing',
    pt_hide_landing_action: 'Hide from Landing',
    pt_delete_confirm: 'Delete this product? This cannot be undone.',

    // Categories Tab
    cat_mgr_title: 'Categories & Subcategories Manager',
    cat_mgr_subtitle: 'Add, rename (English & Bangla), reorder, or delete any category and subcategory across the storefront',
    cat_add_heading: 'Add New Category',
    cat_en_label: 'English Name *',
    cat_en_ph: 'e.g. Saree',
    cat_bn_label: 'Bangla Name',
    cat_bn_ph: 'e.g. শাড়ি',
    cat_sort_label: 'Sort Order',
    cat_add_submit: 'Add Category',
    cat_empty: 'No categories yet. Add your first category above.',
    cat_order_badge: 'Order:',
    cat_sub_count: 'subcategories',
    cat_prod_count: 'products',
    cat_sub_heading: 'Subcategories',
    cat_sub_empty: 'No subcategories yet.',
    cat_sub_en_ph: 'New Subcategory (EN, e.g. Muslin)',
    cat_sub_bn_ph: 'Bangla Name (e.g. মসলিন)',
    cat_sub_add_btn: '+ Add Subcategory',
    cat_delete_confirm: 'Delete this category and all of its subcategories?',
    cat_sub_delete_confirm: 'Delete this subcategory?',
    cat_msg_added: 'Category added successfully.',
    cat_msg_updated: 'Category updated and synced with products.',
    cat_msg_sub_added: 'Subcategory added.',
    cat_msg_sub_updated: 'Subcategory updated and synced with products.',

    // Settings Tab
    set_title: 'Store Settings',
    set_subtitle: 'Configure live delivery charges and product-wise discount offers',
    set_delivery_title: 'Delivery Charges',
    set_delivery_sub: 'Applied automatically at customer checkout',
    set_dhaka_charge: 'Dhaka Delivery Charge (৳)',
    set_outside_charge: 'Outside Dhaka Delivery Charge (৳)',
    set_delivery_save: 'Save Delivery Charges',
    set_discount_title: 'Product-Wise Discount Offer',
    set_discount_sub: 'Select any product to apply a fixed (৳ Off) or percentage (% Off) promotional offer',
    set_select_prod: 'Select Product *',
    set_choose_prod: '— Choose a product —',
    set_disc_type: 'Discount Type',
    set_disc_fixed: 'Fixed (৳ Off)',
    set_disc_percent: 'Percentage (% Off)',
    set_disc_val: 'Discount Value',
    set_disc_apply: 'Apply Offer',
    set_active_discounts: 'Active Product Discounts',
    set_no_discounts: 'No products currently have an active discount.',

    // Reviews Tab
    rev_title: 'Customer Reviews & Social Screenshots',
    rev_subtitle: 'Moderate website reviews and publish WhatsApp, Facebook, or Instagram screenshots',
    rev_web_title: 'Website Customer Reviews Control',
    rev_web_sub: 'Highlight featured reviews to pin them first, hide unwanted reviews, or delete permanently',
    rev_loading: 'Loading reviews...',
    rev_web_empty: 'No website customer reviews submitted yet.',
    rev_highlighted: 'Highlighted',
    rev_hidden: 'Hidden',
    rev_btn_highlight: 'Highlight',
    rev_btn_unhighlight: 'Unhighlight',
    rev_btn_hide: 'Hide',
    rev_btn_show: 'Show',
    rev_social_title: 'Post Social Media Screenshot',
    rev_social_sub: 'Upload customer chat or comment screenshots from WhatsApp, Facebook, or Instagram',
    rev_cust_name: 'Customer Name *',
    rev_cust_name_ph: 'e.g. Dr. Farhana Chowdhury',
    rev_platform: 'Platform *',
    rev_screenshot: 'Review Screenshot *',
    rev_screenshot_btn: 'Upload Screenshot',
    rev_post_btn: 'Post Review',
    rev_posted_list: 'Published Social Media Reviews',
    rev_social_empty: 'No social media screenshots published yet.',
    rev_delete_confirm: 'Delete this review permanently?',
  },
  bn: {
    // Shared
    brand_name: 'তেরো পার্বণ',
    operations_desk: 'অপারেশনস ডেস্ক',
    live_session: 'লাইভ সেশন',
    view_storefront: 'স্টোরফ্রন্ট দেখুন',
    logout: 'লগআউট',
    saving: 'সংরক্ষণ হচ্ছে...',
    loading: 'লোড হচ্ছে...',
    refresh: '↻ রিফ্রেশ',
    edit: 'পরিবর্তন করুন',
    save: 'সংরক্ষণ করুন',
    cancel: 'বাতিল',
    delete: 'মুছে ফেলুন',
    remove: 'সরান',
    add: 'যোগ করুন',
    adding: 'যোগ হচ্ছে...',
    no_media: 'ছবি নেই',

    // Login Screen
    login_return: 'স্টোরফ্রন্টে ফিরে যান',
    login_restricted: 'সংরক্ষিত প্রবেশাধিকার',
    login_atelier: 'বুটিক অ্যাটেলিয়ার',
    login_title: 'তেরো পার্বণ অ্যাডমিন প্যানেল',
    login_subtitle: 'অ্যাডমিন কন্ট্রোল প্যানেল',
    login_password_label: 'অ্যাক্সেস পাসওয়ার্ড',
    login_password_placeholder: 'অ্যাডমিন পাসওয়ার্ড লিখুন...',
    login_submit: 'লগইন করুন',
    login_verifying: 'যাচাই হচ্ছে...',
    login_invalid: 'ভুল পাসওয়ার্ড। অনুগ্রহ করে আবার চেষ্টা করুন।',
    login_network_err: 'সংযোগে ত্রুটি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
    login_footer_note: 'সুরক্ষিত সেশন • তেরো পার্বণ',

    // Dashboard Header & Tabs
    dashboard_title: 'অ্যাডমিন ড্যাশবোর্ড',
    dashboard_subtitle: 'পণ্য, ক্যাটাগরি, অর্ডার, রিভিউ এবং স্টোর সেটিংস পরিচালনা করুন',
    tab_products: '📦 পণ্যসমূহ',
    tab_categories: '🏷️ ক্যাটাগরি ও সাব-ক্যাটাগরি',
    tab_orders: '📋 অর্ডারসমূহ',
    tab_reviews: '💬 ক্রেতাদের রিভিউ',
    tab_settings: '⚙️ সেটিংস',

    // KPI Cards
    kpi_today_label: 'আজকের অর্ডার',
    kpi_today_sub: 'আজ অর্ডার করা হয়েছে',
    kpi_pending_label: 'অপেক্ষমাণ অর্ডার',
    kpi_pending_sub: 'নিশ্চিতকরণের অপেক্ষায়',
    kpi_revenue_label: 'মোট বিক্রি',
    kpi_revenue_sub: 'নিশ্চিতকৃত / পাঠানো / সম্পন্ন',
    kpi_oos_label: 'স্টক শেষ পণ্য',
    kpi_oos_sub: 'পুনরায় স্টক প্রয়োজন',

    // Orders Tab
    orders_heading: 'আগত অর্ডারসমূহ',
    orders_loading: 'অর্ডার লোড হচ্ছে...',
    orders_empty: 'এখনো কোনো অর্ডার আসেনি।',
    order_total_cod: 'সর্বমোট (ক্যাশ অন ডেলিভারি)',
    order_items_label: 'অর্ডারকৃত পোশাক',
    order_status_label: 'অবস্থা:',
    order_call: 'কল করুন',
    order_whatsapp: 'হোয়াটসঅ্যাপ',
    order_confirm_btn: '✓ অর্ডার নিশ্চিত করুন',
    order_ship_btn: '🚚 ডেলিভারিতে পাঠান',
    order_deliver_btn: '✓ ডেলিভারি সম্পন্ন',
    order_reject_btn: '✕ বাতিল করুন',
    order_print_memo: '🖨 মেমো প্রিন্ট',
    status_Pending: 'অপেক্ষমাণ',
    status_Confirmed: 'নিশ্চিতকৃত',
    status_Shipped: 'ডেলিভারির পথে',
    status_Delivered: 'ডেলিভারি সম্পন্ন',
    status_Rejected: 'বাতিল',

    // Products Tab
    products_heading: 'পণ্য তালিকা',
    products_clear_all: 'সব টেস্ট প্রোডাক্ট মুছুন',
    products_clearing: 'মুছে ফেলা হচ্ছে...',
    products_clear_confirm: 'আপনি কি ডাটাবেস থেকে সব ডামি/টেস্ট প্রোডাক্ট স্থায়ীভাবে মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।',
    products_add_btn: '+ নতুন পণ্য যোগ করুন',
    products_new_title: 'নতুন পণ্য',
    products_edit_title: 'পণ্য সম্পাদনা করুন',
    products_loading: 'পণ্য লোড হচ্ছে...',
    products_empty: 'এখনো কোনো পণ্য নেই। উপরে ক্লিক করে প্রথম পণ্য যোগ করুন।',
    products_count_single: 'টি পণ্য তালিকায় রয়েছে',
    products_count_plural: 'টি পণ্য তালিকায় রয়েছে',

    // Product Form
    pf_title_en: 'ইংরেজি নাম *',
    pf_title_en_ph: 'যেমন: Roktojoba Jamdani',
    pf_title_bn: 'বাংলা নাম',
    pf_title_bn_ph: 'যেমন: রক্তজবা জামদানি',
    pf_category: 'ক্যাটাগরি *',
    pf_add_new_cat: '+ নতুন ক্যাটাগরি যোগ করুন',
    pf_new_cat_ph: 'নতুন ক্যাটাগরির নাম লিখুন...',
    pf_subcategory: 'সাব-ক্যাটাগরি',
    pf_no_sub: '— কোনোটিই নয় —',
    pf_add_new_sub: '+ নতুন সাব-ক্যাটাগরি যোগ করুন',
    pf_new_sub_ph: 'নতুন সাব-ক্যাটাগরির নাম লিখুন...',
    pf_price: 'নিয়মিত মূল্য (৳) *',
    pf_discount_price: 'ছাড়কৃত মূল্য (৳)',
    pf_discount_ph: 'ঐচ্ছিক',
    pf_fabric: 'কাপড়ের ধরন / মান',
    pf_fabric_ph: 'যেমন: ৮৪ কাউন্ট খাঁটি সুতি',
    pf_description: 'বিবরণ',
    pf_description_ph: 'পণ্যের বিস্তারিত বিবরণ লিখুন...',
    pf_media_label: 'পণ্যের ছবি ও ভিডিও',
    pf_media_hint: 'ছবি আপলোড করুন (গ্যালারি বা ফাইল থেকে)',
    pf_media_subhint: 'একসাথে একাধিক ছবি বা ভিডিও নির্বাচন করুন — প্রথমটি কভার ছবি হবে',
    pf_media_add_more: 'আরও ছবি/ভিডিও',
    pf_media_cover: 'কভার',
    pf_in_stock: 'স্টকে আছে',
    pf_show_landing: 'ল্যান্ডিং পেজের বুটিক গ্যালারিতে দেখান',
    pf_btn_add: 'পণ্য যোগ করুন',
    pf_btn_update: 'পণ্য আপডেট করুন',
    pf_btn_uploading: 'মিডিয়া আপলোড হচ্ছে...',

    // Product Table
    pt_col_media: 'ছবি',
    pt_col_title: 'নাম',
    pt_col_category: 'ক্যাটাগরি',
    pt_col_price: 'মূল্য ৳',
    pt_col_stock: 'স্টক',
    pt_col_landing: 'ল্যান্ডিং পেজ',
    pt_col_actions: 'অ্যাকশন',
    pt_in_stock: 'স্টকে আছে',
    pt_out_of_stock: 'স্টক শেষ',
    pt_on_landing: 'ল্যান্ডিং পেজে আছে',
    pt_hidden_landing: 'লুকানো',
    pt_show_landing_action: 'ল্যান্ডিং পেজে দেখান',
    pt_hide_landing_action: 'ল্যান্ডিং পেজ থেকে সরান',
    pt_delete_confirm: 'আপনি কি এই পণ্যটি স্থায়ীভাবে মুছে ফেলতে চান?',

    // Categories Tab
    cat_mgr_title: 'ক্যাটাগরি ও সাব-ক্যাটাগরি ম্যানেজার',
    cat_mgr_subtitle: 'স্টোরফ্রন্টের সব ক্যাটাগরি ও সাব-ক্যাটাগরি যোগ, পরিবর্তন (ইংরেজি ও বাংলা), ক্রম বা মুছে ফেলুন',
    cat_add_heading: 'নতুন ক্যাটাগরি যোগ করুন',
    cat_en_label: 'ইংরেজি নাম *',
    cat_en_ph: 'যেমন: Saree',
    cat_bn_label: 'বাংলা নাম',
    cat_bn_ph: 'যেমন: শাড়ি',
    cat_sort_label: 'ক্রম (Sort Order)',
    cat_add_submit: 'ক্যাটাগরি যোগ করুন',
    cat_empty: 'এখনো কোনো ক্যাটাগরি নেই। উপরে প্রথম ক্যাটাগরি যোগ করুন।',
    cat_order_badge: 'ক্রম:',
    cat_sub_count: 'টি সাব-ক্যাটাগরি',
    cat_prod_count: 'টি পণ্য',
    cat_sub_heading: 'সাব-ক্যাটাগরিসমূহ',
    cat_sub_empty: 'এখনো কোনো সাব-ক্যাটাগরি নেই।',
    cat_sub_en_ph: 'ইংরেজি নাম (যেমন: Muslin)',
    cat_sub_bn_ph: 'বাংলা নাম (যেমন: মসলিন)',
    cat_sub_add_btn: '+ সাব-ক্যাটাগরি যোগ করুন',
    cat_delete_confirm: 'এই ক্যাটাগরি এবং এর ভেতরের সব সাব-ক্যাটাগরি মুছে ফেলতে চান?',
    cat_sub_delete_confirm: 'এই সাব-ক্যাটাগরিটি মুছে ফেলতে চান?',
    cat_msg_added: 'ক্যাটাগরি সফলভাবে যোগ করা হয়েছে।',
    cat_msg_updated: 'ক্যাটাগরি আপডেট এবং পণ্যের সাথে সিঙ্ক করা হয়েছে।',
    cat_msg_sub_added: 'সাব-ক্যাটাগরি যোগ করা হয়েছে।',
    cat_msg_sub_updated: 'সাব-ক্যাটাগরি আপডেট এবং পণ্যের সাথে সিঙ্ক করা হয়েছে।',

    // Settings Tab
    set_title: 'স্টোর সেটিংস',
    set_subtitle: 'ডেলিভারি চার্জ এবং পণ্যভিত্তিক ছাড়ের অফার নির্ধারণ করুন',
    set_delivery_title: 'ডেলিভারি চার্জ',
    set_delivery_sub: 'ক্রেতার চেকআউটে স্বয়ংক্রিয়ভাবে যোগ হবে',
    set_dhaka_charge: 'ঢাকার ভেতরে ডেলিভারি চার্জ (৳)',
    set_outside_charge: 'ঢাকার বাইরে ডেলিভারি চার্জ (৳)',
    set_delivery_save: 'ডেলিভারি চার্জ সংরক্ষণ করুন',
    set_discount_title: 'পণ্যভিত্তিক ডিসকাউন্ট অফার',
    set_discount_sub: 'যেকোনো পণ্যে নির্দিষ্ট টাকা (৳) বা শতাংশ (%) ছাড় যোগ করুন',
    set_select_prod: 'পণ্য নির্বাচন করুন *',
    set_choose_prod: '— একটি পণ্য বাছাই করুন —',
    set_disc_type: 'ছাড়ের ধরন',
    set_disc_fixed: 'নির্দিষ্ট টাকা (৳ ছাড়)',
    set_disc_percent: 'শতাংশ (% ছাড়)',
    set_disc_val: 'ছাড়ের পরিমাণ',
    set_disc_apply: 'অফার চালু করুন',
    set_active_discounts: 'চলমান ডিসকাউন্ট অফারসমূহ',
    set_no_discounts: 'বর্তমানে কোনো পণ্যে ছাড় চালু নেই।',

    // Reviews Tab
    rev_title: 'ক্রেতাদের রিভিউ ও সোশ্যাল মিডিয়া স্ক্রিনশট',
    rev_subtitle: 'ওয়েবসাইটের রিভিউ নিয়ন্ত্রণ করুন এবং হোয়াটসঅ্যাপ, ফেসবুক বা ইনস্টাগ্রাম স্ক্রিনশট প্রকাশ করুন',
    rev_web_title: 'কাস্টমার রিভিউ কন্ট্রোল',
    rev_web_sub: 'পছন্দের রিভিউ হাইলাইট করুন, লুকান বা স্থায়ীভাবে মুছে ফেলুন',
    rev_loading: 'রিভিউ লোড হচ্ছে...',
    rev_web_empty: 'এখনো কোনো ওয়েবসাইট রিভিউ জমা পড়েনি।',
    rev_highlighted: 'হাইলাইটেড',
    rev_hidden: 'লুকানো',
    rev_btn_highlight: 'হাইলাইট করুন',
    rev_btn_unhighlight: 'হাইলাইট সরান',
    rev_btn_hide: 'লুকান',
    rev_btn_show: 'দেখান',
    rev_social_title: 'সোশ্যাল মিডিয়া রিভিউ পোস্ট করুন',
    rev_social_sub: 'হোয়াটসঅ্যাপ, ফেসবুক বা ইনস্টাগ্রাম থেকে ক্রেতার মতামতের স্ক্রিনশট আপলোড করুন',
    rev_cust_name: 'কাস্টমারের নাম *',
    rev_cust_name_ph: 'যেমন: ডা. ফারহানা চৌধুরী',
    rev_platform: 'কোথাকার রিভিউ *',
    rev_screenshot: 'রিভিউ স্ক্রিনশট *',
    rev_screenshot_btn: 'স্ক্রিনশট আপলোড করুন',
    rev_post_btn: 'পোস্ট করুন',
    rev_posted_list: 'প্রকাশিত সোশ্যাল মিডিয়া রিভিউসমূহ',
    rev_social_empty: 'এখনো কোনো সোশ্যাল মিডিয়া স্ক্রিনশট যোগ করা হয়নি।',
    rev_delete_confirm: 'আপনি কি এই রিভিউটি স্থায়ীভাবে মুছে ফেলতে চান?',
  },
};

export function useAdminTranslation() {
  const { language, setLanguage, toggleLanguage, formatPrice } = useLanguage();
  const at = (key) => {
    const dict = ADMIN_TRANSLATIONS[language] || ADMIN_TRANSLATIONS.en;
    return dict[key] || ADMIN_TRANSLATIONS.en[key] || key;
  };
  return { language, setLanguage, toggleLanguage, at, formatPrice };
}

export function AdminLanguageToggle({ className = '' }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={`inline-flex items-center rounded-full border border-[#C5A059]/45 bg-[#FAF8F5] p-0.5 text-[11px] font-sans shadow-2xs ${className}`}
      role="group"
      aria-label="Admin language switcher"
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-2.5 py-1 rounded-full font-semibold tracking-wider transition-all ${
          language === 'en'
            ? 'bg-[#C8102E] text-white shadow-xs'
            : 'text-[#1A1A1A] hover:text-[#C8102E]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('bn')}
        className={`px-2.5 py-1 rounded-full font-bengali font-semibold transition-all ${
          language === 'bn'
            ? 'bg-[#C8102E] text-white shadow-xs'
            : 'text-[#1A1A1A] hover:text-[#C8102E]'
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
