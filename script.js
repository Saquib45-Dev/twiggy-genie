const restaurants = [
 {id:1,name:"The Little Napoli",category:"Pizza",cuisine:"Wood-fired pizza · Italian",rating:4.8,time:"25–30 min",price:280,emoji:"🍕",bg:"food-bg-1",tag:"GENIE LOVES THIS",dish:"Margherita Pizza",dishPrice:249,veg:true},
 {id:2,name:"Green Bowl Co.",category:"Healthy",cuisine:"Fresh bowls · Salads",rating:4.7,time:"20–25 min",price:220,emoji:"🥗",bg:"food-bg-2",tag:"FRESH & FEEL-GOOD",dish:"Rainbow Power Bowl",dishPrice:219,veg:true},
 {id:3,name:"Bombay Spice House",category:"Indian",cuisine:"North Indian · Comfort food",rating:4.6,time:"30–35 min",price:260,emoji:"🍛",bg:"food-bg-3",tag:"LOCAL FAVOURITE",dish:"Paneer Tikka Meal",dishPrice:269,veg:true},
 {id:4,name:"Bun & Beyond",category:"Burger",cuisine:"Smash burgers · Fries",rating:4.5,time:"20–25 min",price:240,emoji:"🍔",bg:"food-bg-4",tag:"CROWD PLEASER",dish:"Classic Smash Burger",dishPrice:229,veg:false},
 {id:5,name:"Wok This Way",category:"Asian",cuisine:"Asian bowls · Noodles",rating:4.7,time:"25–30 min",price:250,emoji:"🍜",bg:"food-bg-5",tag:"A LITTLE ADVENTURE",dish:"Chilli Garlic Noodles",dishPrice:199,veg:true},
 {id:6,name:"Sugar & Crumb",category:"Dessert",cuisine:"Desserts · Bakes",rating:4.9,time:"15–20 min",price:180,emoji:"🍰",bg:"food-bg-6",tag:"SWEET LITTLE JOY",dish:"Chocolate Fudge Cake",dishPrice:159,veg:true}
];
let cart = [];
let favorites = [];
let orders = [];
let activeCategory = "All";
let searchTerm = "";
let sortMode = "Recommended";
let preferences = {diet:"Any",budget:500,avoid:""};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
function money(n){return "₹"+Number(n).toLocaleString("en-IN")}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function getFiltered(){
 let list=restaurants.filter(r=>(activeCategory==="All"||r.category===activeCategory)&&(`${r.name} ${r.cuisine} ${r.dish}`.toLowerCase().includes(searchTerm)));
 if(sortMode==="Rating") list.sort((a,b)=>b.rating-a.rating);
 if(sortMode==="Price: low to high") list.sort((a,b)=>a.price-b.price);
 return list;
}
function restaurantCard(r){
 const saved=favorites.includes(r.id);
 return `<article class="restaurant-card"><div class="restaurant-image ${r.bg}"><span class="image-label">${r.tag}</span><span class="food-art">${r.emoji}</span><button class="heart-button ${saved?"saved":""}" data-fav="${r.id}" aria-label="Save favourite">${saved?"♥":"♡"}</button></div><div class="restaurant-info"><div class="restaurant-title-row"><h3>${r.name}</h3><span class="rating">★ ${r.rating}</span></div><p class="restaurant-meta">${r.cuisine}</p><div class="restaurant-bottom"><span>◷ ${r.time} · ${money(r.price)} for two</span><button class="add-button" data-add="${r.id}">＋ Add</button></div></div></article>`;
}
function renderRestaurants(){
 const list=getFiltered();$("#restaurantGrid").innerHTML=list.map(restaurantCard).join("");
 $("#emptyState").classList.toggle("hidden",list.length>0);
}
function renderFavorites(){
 const list=restaurants.filter(r=>favorites.includes(r.id));
 $("#favoritesGrid").innerHTML=list.map(restaurantCard).join("");
 $("#favoritesEmpty").classList.toggle("hidden",list.length>0);
}
function addToCart(id){
 const r=restaurants.find(x=>x.id===id);if(!r)return;
 const found=cart.find(x=>x.id===id);
 if(found)found.qty++;else cart.push({id:r.id,name:r.dish,restaurant:r.name,price:r.dishPrice,emoji:r.emoji,qty:1});
 renderCart();toast(`${r.dish} added to your cart`);
}
function updateQty(id,delta){
 const item=cart.find(x=>x.id===id);if(!item)return;
 item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);
 renderCart();
}
function cartTotals(){const subtotal=cart.reduce((s,x)=>s+x.price*x.qty,0);return{subtotal,delivery:cart.length?30:0,total:subtotal+(cart.length?30:0)}}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0),t=cartTotals();
 $("#cartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;
 $("#cartItems").innerHTML=cart.map(x=>`<div class="cart-item"><div class="cart-item-emoji">${x.emoji}</div><div class="cart-item-info"><b>${x.name}</b><small>${x.restaurant} · ${money(x.price)}</small></div><div class="qty-control"><button data-qty="${x.id}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${x.id}" data-delta="1">+</button></div></div>`).join("");
 $("#cartEmpty").classList.toggle("hidden",cart.length>0);$("#cartSummary").classList.toggle("hidden",cart.length===0);
 $("#subtotal").textContent=money(t.subtotal);$("#deliveryFee").textContent=money(t.delivery);$("#total").textContent=money(t.total);
}
function openCart(){ $("#overlay").classList.add("show");$("#cartDrawer").classList.add("open");}
function closeCart(){ $("#overlay").classList.remove("show");$("#cartDrawer").classList.remove("open");}
function navigate(page){
 $$(".page").forEach(p=>p.classList.remove("active-page"));
 const target=$("#page-"+page);if(target)target.classList.add("active-page");
 $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 $("#sidebar").classList.remove("mobile-open");
 if(page==="favorites")renderFavorites();
 window.scrollTo({top:0,behavior:"smooth"});
}
function toggleFavorite(id){
 favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
 renderRestaurants();renderFavorites();toast(favorites.includes(id)?"Saved to your favourites":"Removed from favourites");
}
function addMessage(text,who){
 const wrap=document.createElement("div");wrap.className=`message ${who==="user"?"user-message":"genie-message"}`;
 if(who==="genie"){const av=document.createElement("span");av.className="mini-avatar";av.textContent="✳";wrap.appendChild(av)}
 const body=document.createElement("div"),p=document.createElement("p"),small=document.createElement("small");
 p.textContent=text;small.textContent="Just now";body.append(p,small);wrap.appendChild(body);$("#chatMessages").appendChild(wrap);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
}
function genieReply(message){
 const q=message.toLowerCase();let matches=restaurants.filter(r=>r.dishPrice<=Number(preferences.budget));
 if(preferences.diet==="Vegetarian"||preferences.diet==="Vegan")matches=matches.filter(r=>r.veg);
 if(preferences.diet==="Non-vegetarian")matches=matches.filter(r=>!r.veg||r.category==="Asian");
 if(q.includes("spicy")||q.includes("chilli"))matches=matches.filter(r=>["Indian","Asian"].includes(r.category));
 if(q.includes("healthy")||q.includes("salad"))matches=matches.filter(r=>r.category==="Healthy");
 if(q.includes("cheese")||q.includes("pizza"))matches=matches.filter(r=>r.category==="Pizza"||r.category==="Burger");
 if(q.includes("sweet")||q.includes("dessert")||q.includes("cake"))matches=matches.filter(r=>r.category==="Dessert");
 if(preferences.avoid)matches=matches.filter(r=>!`${r.name} ${r.dish}`.toLowerCase().includes(preferences.avoid.toLowerCase()));
 if(!matches.length)return "I couldn't find a close match in this small demo menu. Try relaxing your budget or preference, or browse all restaurants on Discover.";
 const picks=matches.slice(0,2).map(r=>`${r.dish} at ${r.name} (${money(r.dishPrice)})`).join(" and ");
 return `Ooh, I have a couple of ideas! Try ${picks}. These fit your current demo preferences. Add one from Discover to see the cart and order flow.`;
}
function sendChat(text){
 const value=(text||$("#chatInput").value).trim();if(!value)return;
 addMessage(value,"user");$("#chatInput").value="";
 setTimeout(()=>addMessage(genieReply(value),"genie"),450);
}
function showOrderPreview(){
 if(!cart.length)return;
 const t=cartTotals();$("#previewItems").innerHTML=cart.map(x=>`<div class="preview-line"><span>${x.qty} × ${x.name}</span><b>${money(x.qty*x.price)}</b></div>`).join("")+`<div class="preview-line"><span>Delivery fee</span><b>${money(t.delivery)}</b></div>`;
 $("#previewTotal").textContent=money(t.total);$("#orderModal").classList.add("show");
}
function confirmOrder(){
 const t=cartTotals(),id="TG"+Math.random().toString(36).slice(2,8).toUpperCase();
 orders.unshift({id,items:cart.map(x=>({...x})),total:t.total,date:new Date().toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})});
 cart=[];renderCart();$("#orderModal").classList.remove("show");closeCart();renderOrders();toast(`Demo order ${id} confirmed!`);navigate("orders");
}
function renderOrders(){
 const el=$("#ordersList");
 if(!orders.length){el.innerHTML=`<div class="empty-orders"><span>🛍️</span><h3>Your next favourite meal is waiting.</h3><p>Once you place a demo order, you'll find it here.</p><button class="primary-button" data-page="discover">Explore restaurants →</button></div>`;return}
 el.innerHTML=orders.map(o=>`<div class="order-row"><div class="order-emoji">🥡</div><div><b>Order ${o.id}</b><small>${o.date} · ${o.items.reduce((s,x)=>s+x.qty,0)} item(s) · ${money(o.total)}</small></div><span class="order-status">Demo confirmed</span></div>`).join("");
}
document.addEventListener("click",e=>{
 const page=e.target.closest("[data-page]");if(page){navigate(page.dataset.page);return}
 const add=e.target.closest("[data-add]");if(add){addToCart(Number(add.dataset.add));return}
 const fav=e.target.closest("[data-fav]");if(fav){toggleFavorite(Number(fav.dataset.fav));return}
 const qty=e.target.closest("[data-qty]");if(qty){updateQty(Number(qty.dataset.qty),Number(qty.dataset.delta));return}
 const prompt=e.target.closest("[data-prompt]");if(prompt){sendChat(prompt.dataset.prompt);return}
 const scroll=e.target.closest("[data-scroll]");if(scroll){document.getElementById(scroll.dataset.scroll).scrollIntoView({behavior:"smooth"});}
});
$("#categoryRow").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;$$(".category").forEach(x=>x.classList.toggle("active",x===b));renderRestaurants()});
$("#clearFilters").addEventListener("click",()=>{activeCategory="All";searchTerm="";$("#globalSearch").value="";$$(".category").forEach(x=>x.classList.toggle("active",x.dataset.category==="All"));renderRestaurants()});
$("#globalSearch").addEventListener("input",e=>{searchTerm=e.target.value.toLowerCase().trim();renderRestaurants()});
$("#sortButton").addEventListener("click",()=>{const modes=["Recommended","Rating","Price: low to high"];sortMode=modes[(modes.indexOf(sortMode)+1)%modes.length];$("#sortLabel").textContent=sortMode;renderRestaurants()});
$("#resetSearch").addEventListener("click",()=>{$("#globalSearch").value="";searchTerm="";activeCategory="All";$$(".category").forEach(x=>x.classList.toggle("active",x.dataset.category==="All"));renderRestaurants()});
$("#openCart").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
$("#checkoutButton").addEventListener("click",showOrderPreview);$("#closeModal").addEventListener("click",()=>$("#orderModal").classList.remove("show"));$("#backToCart").addEventListener("click",()=>$("#orderModal").classList.remove("show"));$("#confirmOrder").addEventListener("click",confirmOrder);
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();sendChat()});
$("#savePrefs").addEventListener("click",()=>{preferences={diet:$("#dietSelect").value,budget:Number($("#budgetSelect").value),avoid:$("#avoidInput").value.trim()};toast("Your preferences are saved for this demo")});
$("#favoritesQuick").addEventListener("click",()=>navigate("favorites"));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("mobile-open"));
renderRestaurants();renderCart();renderOrders();