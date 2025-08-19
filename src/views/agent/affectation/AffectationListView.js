import { FloatingActionButton } from "../../../components/button/FloatingButton.js";
import { ModernTable } from "../../../components/table/Table.js"; // chemin corrigé
import { AbstractView } from "../../AbstractView.js";
import { AffectationFormModal } from "../../../views/agent/affectation/AffectationFormModal.js";

export class AffectationListView extends AbstractView {
  constructor(app, { params, route } = {}) {
    super(app, { params, route });
    this.controller = app.getController("affectations");
    this.localAffectations = [];
    this.currentView = "table";
    this.formModal = new AffectationFormModal(app);
  }

  async setup() {
    try {
      await this.loadAffectations();
      this.renderHeader();
      this.renderViewToggle();
      this.renderContent();
      this.initFloatingButton();
    } catch (error) {
      console.log(error);
      this.showError("Erreur de chargement des affectations");
    }
  }

  async loadAffectations(forceReload = false) {
    this.localAffectations = await this.controller.loadAffectations(forceReload);
  }

  renderHeader() {
    const header = document.createElement("div");
    header.className = "flex justify-between items-center py-6 px-3";
    header.innerHTML = `
      <div>
        <h2 class="text-xl font-bold">Gestion des affectations</h2>
        <p class="text-sm text-gray-600">
          ${this.localAffectations.length} affectations
        </p>
      </div>
    `;
    this.container.appendChild(header);
  }

  renderViewToggle() {
    this.viewButtons = {};
    const toggleGroup = document.createElement("div");
    toggleGroup.className =
      "view-toggle-group flex rounded-lg mb-6 overflow-hidden px-3";

    ["table"].forEach((viewType) => {
      const button = document.createElement("button");
      button.className = this.getToggleButtonClass(viewType);
      button.innerHTML =
        viewType === "table"
          ? '<i class="ri-table-fill mr-2"></i>Tableau'
          : '<i class="ri-grid-fill mr-2"></i>Cartes';

      this.viewButtons[viewType] = button;
      this.addEventListener(button, "click", () => this.switchView(viewType));
      toggleGroup.appendChild(button);
    });

    this.container.appendChild(toggleGroup);
  }

  getToggleButtonClass(viewType) {
    return `px-4 py-2 transition duration-150 ${
      this.currentView === viewType
        ? "bg-primary text-white"
        : "bg-white hover:bg-base-200"
    }`;
  }

  switchView(viewType) {
    if (this.currentView !== viewType) {
      this.currentView = viewType;
      Object.entries(this.viewButtons).forEach(([type, button]) => {
        button.className = this.getToggleButtonClass(type);
      });
      this.renderContent();
    }
  }

  renderContent() {
    const content =
      this.container.querySelector("#content-container") ||
      document.createElement("div");
    content.id = "content-container";
    content.innerHTML = "";

    if (this.currentView === "table") {
      this.renderTableView(content);
    }

    if (!this.container.querySelector("#content-container")) {
      this.container.appendChild(content);
    }
  }

  renderTableView(container) {
    const table = new ModernTable({
      columns: [
        { header: "ID", key: "id", sortable: true },
        {
          header: "Étudiant",
          key: "etudiant",
          render: (item) =>
            `<div>${item.etudiant?.nom || "-"} ${item.etudiant?.prenom || ""}</div>`,
        },
        {
          header: "Chambre",
          key: "chambre",
          render: (item) =>
            `<div>${item.chambre?.code || "-"} - Bloc ${item.chambre?.bloc || "-"} / Étage ${item.chambre?.etage || "-"}</div>`,
        },
      ],
      data: this.localAffectations,
      searchable: true,
      sortable: true,
      striped: true,
      hoverEffect: true,
      itemsPerPage: 5,
      actions: {
        displayMode: "direct",
        items: [
          {
            name: "edit",
            icon: "ri-edit-line",
            className: "btn-primary",
          },
          {
            name: "delete",
            icon: "ri-delete-bin-line",
            className: "btn-error",
          },
        ],
      },
      onAction: (action, id) => this.handleAffectationAction(action, id),
    });

     
      

    container.appendChild(table.render());
    table.update(this.localAffectations, 1);
    
    setTimeout(()=>{
      this.table.update(this.affectation)
      },100)

    
  }

  initFloatingButton() {
    this.fab = new FloatingActionButton({
      icon: "ri-add-line",
      color: "primary",
      position: "bottom-right",
      size: "lg",
      onClick: () => {
        this.formModal.open();
      },
    });
  }

  async handleAffectationAction(action, id) {
    const affectation = this.localAffectations.find((a) => a.id == id);
    if (!affectation) return;

    switch (action) {
      case "edit":
        alert("Ouvrir la modale d'édition pour l’affectation " + id);
        break;
      case "delete":
        const confirmed = confirm(
          "Voulez-vous vraiment supprimer cette affectation ?"
        );
        if (!confirmed) return;
        await this.controller.deleteAffectation(id);
        await this.refreshView();
        break;
      default:
        console.warn(`Action non gérée: ${action}`);
    }
  }

  async refreshView() {
    await this.loadAffectations(true);
    this.renderContent();
  }

  

  cleanup() {
    if (this.fab) this.fab.destroy();
    if (this.formModal) this.formModal.close();
  }
}
