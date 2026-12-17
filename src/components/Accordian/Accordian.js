import React, { useState, useEffect } from "react";
import Accordion from "@material-ui/core/Accordion";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import Typography from "@material-ui/core/Typography";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";

export default function Accordian(props) {
  const [expanded, setExpanded] = useState();
  const handleChange = (contentObj) => (event, newExpanded) => {
    console.log('handleChange?>', contentObj,event, newExpanded)
    setExpanded(newExpanded ? contentObj.contentId : false);
    console.log('handleChange222?>', contentObj,event, newExpanded)

    props.selectedAccordian(contentObj, event, newExpanded)
  };
  const handleOnClickAccordian = (contentObj) => {
    // props.selectedAccordian(contentObj)
  }

  useEffect(() => {
    console.log('useEffect?>', props.expandedobj)

    setExpanded(props.expandedobj);
  }, [expanded]);

  return (
    <Accordion
      key={props.contentObj.contentId}
      expanded={expanded === props.contentObj.contentId}
      onChange={handleChange(props.contentObj)}
      onClick={() => handleOnClickAccordian(props.contentObj)}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        aria-controls="panel1bh-content"
        id="panel1bh-header"
        className="gklistdetails-accordion-headerlink"
      >
        <Typography className="gklistdetails-accordion-header">
          {props.contentObj.contentName}
        </Typography>
      </AccordionSummary>
      <AccordionDetails className="gklistdetails-summary">
        <Typography>
          <div className="gklistdetails-root">
            {props.contentObj.description &&
              JSON.parse(props.contentObj.description)}
            {/* {props.contentObj.data &&
              self.renderSubDetailAccordian(props.contentObj.data)} */}
          </div>
        </Typography>
      </AccordionDetails>
    </Accordion>
  )
}
