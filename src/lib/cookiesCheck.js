import Cookies from "js-cookie";

export function cookiesCheck() {
    const token = Cookies.get('wy_store');

    return token;
}