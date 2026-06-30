const TRANSLATION_MAP = {
  '烫画': 'Heat Transfer',
  '直喷': 'Direct-to-Garment',
  '待推送': 'Pending Push',
  '待推审': 'Pending Review',
  '审核中': 'Under Review',
  '工厂审核': 'Factory Audit',
  '生产中': 'In Production',
  '已发货': 'Shipped',
  '已关闭': 'Closed',
  '退款中': 'Refunding',
  '已退款': 'Refunded',
  '已拒绝': 'Rejected',
  '拒绝': 'Rejected',
  '订单ID': 'Order ID',
  '收件人': 'Recipient',
  '地址': 'Address',
  '数量': 'Quantity',
  '颜色': 'Color',
  '尺码': 'Size',
  '尺码表': 'Size Chart',
  '公司': 'Company',
  '备注': 'Notes',
  '物流': 'Logistics',
  '快递': 'Courier',
  '运单号': 'Tracking Number',
  '未发货': 'Not Shipped',
  '待付款': 'Pending Payment',
  '已付款': 'Paid',
  '取消': 'Cancelled',
  '订单': 'Order',
  '商品': 'Item',
  '电话': 'Phone',
  '省': 'Province',
  '市': 'City',
  '区': 'District',
  '县': 'County',
  '发货': 'Delivery',
  '跟踪': 'Tracking',
  '完成': 'Completed',
  '收货人': 'Recipient',
  '收货地址': 'Shipping Address',
  '发货公司': 'Courier Company',
  '数量': 'Quantity',
  '商品名称': 'Product Name',
  '订单状态': 'Order Status',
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
  ['placeholder', 'value', 'title', 'alt'].forEach(attr => {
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

const translateObserver = new MutationObserver(mutations => {
  const nodes = [];
  mutations.forEach(mutation => {
    if (mutation.type === 'childList') {
      mutation.addedNodes.forEach(node => nodes.push(node));
    }
  });
  if (!nodes.length) return;
  requestAnimationFrame(() => {
    nodes.forEach(node => translateNode(node));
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
