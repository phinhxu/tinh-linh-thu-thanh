// Dùng cho mọi vòng, vệt nằm sát đất: không vẽ đè lên thân nhân vật và quái (xem THAN trong js/models.js)
import { NotEqualStencilFunc } from 'three';
export const DUOI = { stencilWrite: true, stencilRef: 1, stencilFunc: NotEqualStencilFunc };
