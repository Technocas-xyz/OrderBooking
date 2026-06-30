/**
 * Internationalization (i18n) - English Translations
 * Centralized translation file for all user-facing UI text
 */

const i18n = {
  // Navigation
  nav: {
    dashboard: 'Dashboard',
    orders: 'Orders',
    newOrder: 'New Order',
    catalog: 'Catalog',
    settings: 'Settings',
  },

  // Page Titles and Subtitles
  pages: {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Overview of your orders',
    },
    orders: {
      title: 'Orders',
      subtitle: 'Manage and track all orders',
    },
    newOrder: {
      title: 'New Order',
      subtitle: 'Place a new T-shirt order',
    },
    catalog: {
      title: 'Catalog',
      subtitle: 'Browse available styles, colors & sizes',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Configure API credentials',
    },
  },

  // Dashboard
  dashboard: {
    totalOrders: 'Total Orders',
    pendingPush: 'Pending Push',
    inProduction: 'In Production',
    shipped: 'Shipped',
    recentOrders: 'Recent Orders',
    viewAll: 'View all →',
    needsAttention: 'order(s) need attention (rejected or refunding).',
    loading: 'Loading…',
  },

  // Status Labels
  statuses: {
    1: 'Store Audit',
    2: 'Pending Push',
    3: 'Rejected',
    4: 'Factory Audit',
    5: 'In Production',
    12: 'Shipped',
    13: 'Closed',
    14: 'Refunding',
    15: 'Refunded',
    unknown: 'Unknown',
  },

  // Orders Page
  orders: {
    search: 'Search orders…',
    filter: 'Filter',
    status: 'Status',
    all: 'All',
    import: 'Import Order',
    new: 'New Order',
    viewAll: 'View all',
    noOrders: 'No orders yet',
    noMatches: 'No orders match your search',
    id: 'Order ID',
    recipient: 'Recipient',
    items: 'Items',
    date: 'Date',
    status: 'Status',
  },

  // Import Order Modal
  importOrder: {
    title: 'Import Order from Supplier',
    description: 'Enter the order ID exactly as it appears on the supplier portal to pull it into the CRM.',
    orderId: 'Supplier Order ID (platformOid)',
    placeholder: 'e.g. TEST1782754600',
    import: 'Import',
    cancel: 'Cancel',
  },

  // Order Detail Panel
  orderPanel: {
    items: 'Items',
    notes: 'Notes',
    addNote: 'Add a note…',
    saveNotes: 'Save Notes',
    notesPlaceholder: 'Add a note…',
    tracking: 'Tracking',
    courier: 'Courier',
    trackingNumber: 'Tracking Number',
    syncStatus: 'Sync Status',
    getTracking: 'Get Tracking',
    closeOrder: 'Close Order',
  },

  // Update Order Modal
  updateOrder: {
    title: 'Update Order',
    fullName: 'Full Name',
    phone: 'Phone',
    addressLine1: 'Address Line 1',
    city: 'City',
    state: 'State / Province',
    zipCode: 'ZIP Code',
    country: 'Country',
    update: 'Update',
    cancel: 'Cancel',
  },

  // New Order Form
  newOrder: {
    orderInfo: 'Order Info',
    orderId: 'Order ID',
    mustBeUnique: '(must be unique)',
    carrier: 'Carrier',
    carrierPlaceholder: 'USPS / UPS / FedEx',
    orderTime: 'Order Time',
    recipientInfo: 'Recipient Info',
    fullName: 'Full Name',
    phone: 'Phone',
    addressLine1: 'Address Line 1',
    addressLine2: 'Address Line 2',
    city: 'City',
    state: 'State / Province',
    zipCode: 'ZIP Code',
    country: 'Country',
    items: 'Items',
    addItem: 'Add Item',
    productTitle: 'Product Title',
    productTitlePlaceholder: 'e.g. Custom Print T-Shirt',
    style: 'Style',
    color: 'Color',
    size: 'Size',
    craftType: 'Craft Type',
    quantity: 'Quantity',
    printImage: 'Print Image',
    printImageHint: '(PNG, what gets printed)',
    mockupImage: 'Mockup Image',
    mockupImageHint: '(PNG, preview for customer)',
    placeOrder: 'Place Order',
    addItemBtnText: 'Add Item',
    required: 'Required',
    removeItem: 'Remove Item',
  },

  // Craft Types
  craftTypes: {
    1: 'Heat Transfer',
    2: 'DTG Direct-to-Garment',
  },

  // Catalog
  catalog: {
    styles: 'Styles',
    colors: 'Colors',
    sizes: 'Sizes',
    styleName: 'Style',
    styleCode: 'Code',
    colorName: 'Color',
    colorCode: 'Code',
    sizeCode: 'Size',
    sizeName: 'Size Name',
  },

  // Settings
  settings: {
    supplier: 'Supplier API',
    supplierDescription: 'riin.com fulfillment API credentials',
    secretKey: 'Secret Key',
    secretKeyPlaceholder: 'Your API secret key',
    baseUrl: 'Base URL',
    baseUrlPlaceholder: 'https://supplier.api.com',
    environment: 'Environment',
    cloudinary: 'Cloudinary',
    cloudinaryDescription: 'Image upload service credentials',
    cloudName: 'Cloud Name',
    cloudNamePlaceholder: 'your-cloud-name',
    apiKey: 'API Key',
    apiKeyPlaceholder: 'Your API key',
    save: 'Save Settings',
    required: '(required for features to work)',
  },

  // Form Elements
  forms: {
    required: 'Required',
    optional: 'Optional',
    search: 'Search…',
    selectColor: '– Select Color –',
    selectSize: '– Select Size –',
    unknown: 'Unknown',
    cancel: 'Cancel',
    save: 'Save',
    submit: 'Submit',
    delete: 'Delete',
    close: 'Close',
    download: 'Download',
    upload: 'Upload',
    reset: 'Reset',
  },

  // Upload
  upload: {
    dragDropHint: 'Drag and drop or click to upload',
    selectFile: 'Select File',
    uploading: 'Uploading…',
    uploadSuccess: 'Upload complete',
    uploadError: 'Upload failed',
    printImage: 'Upload Print Image',
    mockupImage: 'Upload Mockup Image',
  },

  // Validation Messages
  validation: {
    enterOrderId: 'Enter an order ID',
    fillAllRequired: 'Please fill all required fields',
    addAtLeastOneItem: 'Add at least one item',
    requiredField: 'This field is required',
    invalidEmail: 'Invalid email address',
    invalidPhone: 'Invalid phone number',
    invalidZip: 'Invalid ZIP code',
  },

  // Item Card Validation
  itemValidation: {
    titleRequired: 'title is required',
    styleRequired: 'style is required',
    colorRequired: 'color is required',
    sizeRequired: 'size is required',
    printImageRequired: 'print image is required',
    mockupImageRequired: 'mockup image is required',
  },

  // Success/Error Messages
  messages: {
    orderLoadError: 'Could not load order',
    orderPlacedSuccess: 'placed successfully!',
    orderUpdated: 'Order updated',
    updateFailed: 'Update failed',
    notesSaved: 'Notes saved',
    statusSynced: 'Status synced',
    orderClosed: 'Order closed',
    closeOrderFailed: 'Failed to close order',
    settingsSaved: 'Settings saved',
    saveSettingsFailed: 'Failed to save settings',
    imageUploaded: 'Image uploaded ✓',
    uploadFailed: 'Upload failed:',
    uploadError: 'Upload error:',
    orderImportSuccess: 'Order imported successfully',
    orderImportFailed: 'Failed to import order',
    notesRemoved: 'Notes removed',
    placeOrderFailed: 'Failed to place order',
    connectionSuccess: 'Connected',
  },

  // Buttons
  buttons: {
    newOrder: 'New Order',
    import: 'Import',
    update: 'Update',
    delete: 'Delete',
    close: 'Close',
    save: 'Save',
    cancel: 'Cancel',
    sync: 'Sync',
    export: 'Export',
    download: 'Download',
  },

  // API Labels
  api: {
    connecting: 'Connecting…',
    loading: 'Loading…',
    error: 'An error occurred',
    retry: 'Retry',
    noResults: 'No results found',
  },

  // Environment Badge
  environment: {
    production: '● Production',
    staging: '● Staging',
    development: '● Development',
  },

  // Misc
  misc: {
    tshirtCrm: 'T-Shirt CRM',
    supplier: 'riin.com',
    item: 'Item',
    qty: 'Qty',
    quantity: 'Quantity',
    total: 'Total',
    date: 'Date',
    time: 'Time',
    notes: 'Notes',
    actions: 'Actions',
    status: 'Status',
    details: 'Details',
  },
};

// Helper function to get translation with fallback
function t(path, defaultValue = '') {
  const keys = path.split('.');
  let value = i18n;
  for (const key of keys) {
    value = value?.[key];
    if (value === undefined) return defaultValue;
  }
  return value || defaultValue;
}
