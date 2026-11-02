export const envCopy = {
};
export const inferredBuildTime = (key:string) => /^(NEXT_PUBLIC_|VITE_|REACT_APP_|PUBLIC_|NIXPACKS_|RAILPACK_|NPM_CONFIG_|PIP_|UV_)/.test(key)||['NODE_ENV','CI','DEPLOYVERA_PHP_VERSION'].includes(key);
