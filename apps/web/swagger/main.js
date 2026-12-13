import SwaggerUI from "swagger-ui-dist/swagger-ui-bundle.js";
import "swagger-ui-dist/swagger-ui.css";
import contractUrl from "../../../packages/api-contract/openapi.yaml?url";

SwaggerUI({
  dom_id: "#swagger-ui",
  url: contractUrl,
  deepLinking: true,
  validatorUrl: null,
});
