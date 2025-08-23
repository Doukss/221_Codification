import { AbstractView } from "../../AbstractView.js";
import { Modal } from "../../../components/modal/Modal.js";
import { ModernTable } from "../../../components/table/Table.js"; // ajuste le chemin si besoin
import { ChambreEditModal } from "./ChambreEditModal.js";
import { ChambreFormModal } from "./ChambreFormModal.js";

export class ChambreListView extends AbstractView {
  constructor(app, { params, route } = {}) {
    super(app, { params, route });
    this.controller = app.getController("chambre");
    this.chambres = [];
    this.table = null;
  }

  async render() {
    this.initContainer();
    await this.renderWelcomeMessage();
    await this.renderChambres();
    return this.container;
  }

  initContainer() {
    this.container = document.createElement("div");
    this.container.className = "p-6";
  }

  async renderWelcomeMessage() {
    const welcome = document.createElement("div");
    welcome.className = "mb-8";
    welcome.innerHTML = `
      <h1 class="text-2xl font-bold text-gray-800 dark:text-white">
        Bienvenue, ${this.app.store.state.user?.nom || "Utilisateur"} !
      </h1>
      <p class="text-gray-600 dark:text-gray-300">
        Voici la liste complète des chambres disponibles et occupées.
      </p>
    `;
    this.container.appendChild(welcome);
  }

  async renderChambres() {
    const loader = this.showLoading();

    try {
      this.chambres = await this.controller.loadChambres();

      if (!this.chambres || this.chambres.length === 0) {
        this.showError("Aucune chambre trouvée.");
        return;
      }

      // Préparer les données pour ModernTable
      const data = this.chambres.map(c => ({
        id: c.id,
        code: c.code,
        numero: c.numero,
        type: c.type,
        capacite: c.capacite,
        etat: c.etat,
        etage: `Étage ${c.id_etage}`,
        etatClass: c.etat === "occuper" 
          ? "badge badge-error" 
          : "badge badge-success"
      }));

      // Créer la table moderne
      this.table = new ModernTable({
        columns: [
          { key: "code", header: "Code" },
          { key: "numero", header: "Numéro" },
          { key: "type", header: "Type" },
          { key: "capacite", header: "Capacité" },
          {
            key: "etat",
            header: "État",
            render: (item) =>
              `<span class="${item.etatClass}">${item.etat}</span>`,
          },
          { key: "nom_etage", header: "Étage" },
        ],
        data,
        searchable: true,
        sortable: true,
        striped: true,
        hoverEffect: true,
        itemsPerPage: 5,
        actions: {
          items: [
            {
              name: "edit",
              icon: "ri-edit-2-line",
              className: "btn-primary",
              action: (item) => {
                alert("Ouvrir la modale pour modifier la chambre " + item.id);
              },
            },
            {
              name: "delete",
              icon: "ri-delete-bin-5-line",
              className: "btn-error",
              action: async (item) => {
                if (confirm("Voulez-vous vraiment supprimer cette chambre ?")) {
                  await this.controller.service.deleteChambre(item.id);
                  this.app.eventBus.publish("chambres:updated");
                  this.render();
                }
              },
            },
          ],
        },
      });

    // initFloatingButton() {
    //     this.fab = new FloatingActionButton({
    //       icon: "ri-add-line",
    //       color: "primary",
    //       position: "bottom-right",
    //       size: "lg",
    //       onClick: () => this.formModal.open(),
    //     });
    //   }

      const tableDom = await this.table.getDom();
      this.container.appendChild(tableDom);
      setTimeout(()=>{
      this.table.update(this.chambres)
      },100)
      
    } catch (error) {
      console.error(error);
      this.showError("Impossible de charger les chambres");
    } finally {
      this.hideLoading(loader);
    }
  }
}
