import { createContext, useEffect, useState } from "react";
import { food_list as static_food_list } from "../../assets/assets";
import axios from "axios";
export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const url = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/+$/, "");
  const [token, setToken] = useState("");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("foodiez-favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [food_list, setFoodList] = useState(static_food_list);

  const toggleFavorite = async (itemId) => {
    setFavorites((prev) => {
      const next = prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId];
      localStorage.setItem("foodiez-favorites", JSON.stringify(next));
      return next;
    });
    if (token) {
      try {
        const response = await axios.post(
          url + "/api/user/favorites/toggle",
          { itemId },
          { headers: { token } }
        );
        if (response.data.success && Array.isArray(response.data.favorites)) {
          setFavorites(response.data.favorites);
          localStorage.setItem("foodiez-favorites", JSON.stringify(response.data.favorites));
        }
      } catch (error) {
        console.error("Failed to sync favorite:", error);
      }
    }
  };

  const loadUserProfile = async (authToken) => {
    try {
      const response = await axios.get(url + "/api/user/profile", {
        headers: { token: authToken },
      });
      if (response.data.success && response.data.user) {
        setUser({ name: response.data.user.name, email: response.data.user.email });
        localStorage.setItem(
          "user",
          JSON.stringify({ name: response.data.user.name, email: response.data.user.email })
        );
        if (Array.isArray(response.data.user.favorites)) {
          setFavorites(response.data.user.favorites);
          localStorage.setItem(
            "foodiez-favorites",
            JSON.stringify(response.data.user.favorites)
          );
        }
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("foodiez-favorites");
    setToken("");
    setUser(null);
    setCartItems({});
    setFavorites([]);
  };

  const addToCart = async (itemId) => {
    const product = food_list.find((item) => item._id === itemId);
    if (product && (product.inStock === false || Number(product.stockCount) === 0)) {
      return;
    }
    if (!cartItems[itemId]) {
      setCartItems((prev) => ({ ...prev, [itemId]: 1 }));
    } else {
      setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
    }
    if (token) {
      await axios.post(
        url + "/api/cart/add",
        { itemId },
        { headers: { token } }
      );
    }
  };

  const removeFromCart = async (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
    if (token) {
      await axios.post(
        url + "/api/cart/remove",
        { itemId },
        { headers: { token } }
      );
    }
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        let itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo) {
          totalAmount += itemInfo.price * cartItems[item];
        }
      }
    }
    return totalAmount;
  };

 const fetchFoodList = async () => {
    try {
      const response = await axios.get(url + "/api/food/list");
      if (response.data.success && Array.isArray(response.data.data)) {
        // Use the live database catalog as source of truth so admin adds/removes/stock changes take effect immediately
        setFoodList(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch menu from backend:", error);
    }
};

  const loadCartData = async (token) => {
    try {
      const response = await axios.post(
        url + "/api/cart/get",
        {},
        { headers: { token } }
      );
      setCartItems(response.data.cartData || {});
    } catch (error) {
      console.error("Failed to load cart from backend:", error);
    }
  };

  useEffect(() => {
    async function loadData() {
      await fetchFoodList();
      if (localStorage.getItem("token")) {
        const storedToken = localStorage.getItem("token");
        setToken(storedToken);
        await loadCartData(storedToken);
        await loadUserProfile(storedToken);
      }
    }
    loadData();
  }, []);

  const contextValue = {
    food_list,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
    user,
    setUser,
    favorites,
    toggleFavorite,
    loadUserProfile,
    logout,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
