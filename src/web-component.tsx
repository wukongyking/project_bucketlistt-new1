import React from 'react';
import ReactDOM from 'react-dom/client';
import { Explore3DWidget, Explore3DProps } from './components/Explore3DWidget';
import styles from './styles/widget.css?inline';

class BucketlisttExploreElement extends HTMLElement {
  private root: ReactDOM.Root | null = null;
  private mountPoint: HTMLDivElement | null = null;

  static get observedAttributes() {
    return ['maps-api-key', 'api-base-url', 'initial-destination', 'default-radius'];
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = null;
    this.mountPoint = null;
  }

  private render() {
    if (!this.shadowRoot) return;

    if (!this.root) {
      const styleTag = document.createElement('style');
      styleTag.textContent = styles;

      const mountPoint = document.createElement('div');
      mountPoint.style.width = '100%';
      mountPoint.style.height = '100%';

      this.shadowRoot.innerHTML = '';
      this.shadowRoot.append(styleTag, mountPoint);
      this.mountPoint = mountPoint;
      this.root = ReactDOM.createRoot(this.mountPoint);
    }

    const props: Explore3DProps = {
      mapsApiKey: this.getAttribute('maps-api-key') || undefined,
      apiBaseUrl: this.getAttribute('api-base-url') || undefined,
      initialDestinationSlug: this.getAttribute('initial-destination') || undefined,
      defaultRadiusMeters: Number(this.getAttribute('default-radius')) || 2000,
      onBookActivity: (activity, destination) => {
        const event = new CustomEvent('bucketlistt:book', {
          bubbles: true,
          composed: true,
          cancelable: true,
          detail: { activity, destination },
        });
        const cancelledByHost = !this.dispatchEvent(event);
        if (!cancelledByHost && activity.bookingUrl) {
          window.open(activity.bookingUrl, '_blank', 'noopener,noreferrer');
        }
      },
    };

    this.root.render(
      <React.StrictMode>
        <Explore3DWidget {...props} />
      </React.StrictMode>
    );
  }
}

if (!customElements.get('bucketlistt-explore-3d')) {
  customElements.define('bucketlistt-explore-3d', BucketlisttExploreElement);
}
