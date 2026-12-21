export function shouldRegisterServiceWorker(options: { production: boolean; secureContext: boolean; supported: boolean }): boolean {
    return options.production && options.secureContext && options.supported;
}
