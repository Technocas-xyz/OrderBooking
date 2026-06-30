const TRANSLATION_MAP = {
  // ─── Craft / Production Types ─────────────────────────────────────────────
  '烫画': 'Heat Transfer',
  '直喷': 'Direct-to-Garment',
  '数码直喷': 'Digital Direct-to-Garment',
  '丝网印刷': 'Screen Printing',
  '刺绣': 'Embroidery',
  '热升华': 'Sublimation',

  // ─── Order Statuses ───────────────────────────────────────────────────────
  '待推送': 'Pending Push',
  '待推审': 'Pending Review',
  '审核中': 'Under Review',
  '店铺审核': 'Store Audit',
  '工厂审核': 'Factory Audit',
  '生产中': 'In Production',
  '已发货': 'Shipped',
  '已关闭': 'Closed',
  '退款中': 'Refunding',
  '已退款': 'Refunded',
  '已拒绝': 'Rejected',
  '拒绝': 'Rejected',
  '未发货': 'Not Shipped',
  '待付款': 'Pending Payment',
  '已付款': 'Paid',
  '已取消': 'Cancelled',
  '取消': 'Cancelled',
  '完成': 'Completed',
  '已完成': 'Completed',

  // ─── Order / Shipping Labels ──────────────────────────────────────────────
  '订单ID': 'Order ID',
  '订单编号': 'Order Number',
  '订单状态': 'Order Status',
  '订单时间': 'Order Time',
  '订单': 'Order',
  '收件人': 'Recipient',
  '收货人': 'Recipient',
  '收货地址': 'Shipping Address',
  '发货公司': 'Courier Company',
  '地址': 'Address',
  '物流': 'Logistics',
  '快递': 'Courier',
  '运单号': 'Tracking Number',
  '发货': 'Delivery',
  '跟踪': 'Tracking',

  // ─── Product / Item Labels ────────────────────────────────────────────────
  '商品名称': 'Product Name',
  '商品': 'Item',
  '数量': 'Quantity',
  '颜色': 'Color',
  '尺码表': 'Size Chart',
  '尺码': 'Size',
  '款式': 'Style',
  '型号': 'Model',

  // ─── Contact / Address ────────────────────────────────────────────────────
  '电话': 'Phone',
  '手机号': 'Phone',
  '手机': 'Mobile',
  '省': 'Province',
  '市': 'City',
  '区': 'District',
  '县': 'County',
  '邮编': 'ZIP Code',
  '国家': 'Country',
  '公司': 'Company',

  // ─── General Labels ───────────────────────────────────────────────────────
  '备注': 'Notes',
  '图片': 'Image',
  '打印图': 'Print Image',
  '效果图': 'Mockup Image',
  '成功': 'Success',
  '失败': 'Failed',
  '错误': 'Error',
  '确认': 'Confirm',
  '提交': 'Submit',
  '保存': 'Save',
  '删除': 'Delete',
  '编辑': 'Edit',
  '查看': 'View',
  '搜索': 'Search',
  '筛选': 'Filter',
  '全部': 'All',
  '无': 'None',
  '是': 'Yes',
  '否': 'No',
  '请输入': 'Please enter',
  '必填': 'Required',

  // ─── Garment Types ────────────────────────────────────────────────────────
  'T恤': 'T-Shirt',
  '短袖': 'Short Sleeve',
  '长袖': 'Long Sleeve',
  '卫衣': 'Hoodie',
  '帽衫': 'Hoodie',
  '背心': 'Tank Top',
  'polo衫': 'Polo Shirt',
  'POLO衫': 'Polo Shirt',

  // ─── Common Colors ────────────────────────────────────────────────────────
  '黑色': 'Black',
  '白色': 'White',
  '红色': 'Red',
  '蓝色': 'Blue',
  '绿色': 'Green',
  '黄色': 'Yellow',
  '灰色': 'Gray',
  '粉色': 'Pink',
  '紫色': 'Purple',
  '橙色': 'Orange',
  '棕色': 'Brown',
  '米色': 'Beige',
  '藏青': 'Navy',
  '深蓝': 'Dark Blue',
  '浅蓝': 'Light Blue',
  '深灰': 'Dark Gray',
  '浅灰': 'Light Gray',
  '酒红': 'Burgundy',
  '军绿': 'Army Green',
  '卡其': 'Khaki',
  '天蓝': 'Sky Blue',
  '宝蓝': 'Royal Blue',
  '墨绿': 'Dark Green',
  '花灰': 'Heather Gray',

  // ─── Common Sizes ─────────────────────────────────────────────────────────
  '均码': 'One Size',
  '加大': 'Plus Size',
  '大码': 'Large',
  '小码': 'Small',
};

function translateString(value) {
  if (typeof value !== 'string' || !/[\u4e00-\u9fff]/.test(value)) return value;

  let translated = value;
  for (const [key, replacement] of Object.entries(TRANSLATION_MAP)) {
    translated = translated.split(key).join(replacement);
  }
  return translated;
}

function translateTextNode(node) {
  if (!node || typeof node.nodeValue !== 'string') return;
  if (/[\u4e00-\u9fff]/.test(node.nodeValue)) {
    node.nodeValue = translateString(node.nodeValue);
  }
}

function translateAttributes(el) {
  if (!el || el.nodeType !== 1) return;
  ['placeholder', 'value', 'title', 'alt', 'aria-label', 'data-tooltip'].forEach(attr => {
    if (el.hasAttribute(attr)) {
      const raw = el.getAttribute(attr);
      if (typeof raw === 'string' && /[\u4e00-\u9fff]/.test(raw)) {
        el.setAttribute(attr, translateString(raw));
      }
    }
  });
}

function translateNode(node) {
  if (!node) return;
  if (node.nodeType === Node.TEXT_NODE) {
    translateTextNode(node);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  translateAttributes(node);
  node.childNodes.forEach(child => translateNode(child));
}

function autoTranslateRoot(root = document.body) {
  if (!root) return;
  translateNode(root);
}

let _translating = false;

const translateObserver = new MutationObserver(mutations => {
  if (_translating) return;
  
  const nodes = [];
  let hasCharData = false;
  
  mutations.forEach(mutation => {
    if (mutation.type === 'childList') {
      mutation.addedNodes.forEach(node => nodes.push(node));
    } else if (mutation.type === 'characterData') {
      if (mutation.target && /[\u4e00-\u9fff]/.test(mutation.target.nodeValue || '')) {
        hasCharData = true;
        nodes.push(mutation.target);
      }
    } else if (mutation.type === 'attributes') {
      nodes.push(mutation.target);
    }
  });
  
  if (!nodes.length && !hasCharData) return;
  
  requestAnimationFrame(() => {
    _translating = true;
    nodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        translateTextNode(node);
      } else {
        translateNode(node);
      }
    });
    _translating = false;
  });
});

function initAutoTranslate() {
  autoTranslateRoot(document.body);
  translateObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAutoTranslate);
} else {
  initAutoTranslate();
}
