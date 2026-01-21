import React from 'react';
import Cookies from 'js-cookie';
import { Popup } from 'semantic-ui-react';
import moment from 'moment';

export class JobSummaryCard extends React.Component {
    constructor(props) {
        super(props);
        this.selectJob = this.selectJob.bind(this)
    }

    selectJob(id) {
        var cookies = Cookies.get('talentAuthToken');
        //url: 'http://localhost:51689/listing/listing/closeJob',

        if (this.props.onSelect) {
            this.props.onSelect(id);
        }
    }

    render() {
        const job = this.props.job;
        if (!job) return null;

        const id = job.Id || job.id || "";
        const title = job.Title || job.title || "";
        const summary = job.Summary || job.summary || "";
        const status = job.Status || job.status || "";
        const expiryDate = job.ExpiryDate || job.expiryDate || null;

        const locationObj =
            job.Location ||
            job.location ||
            (job.JobDetails && job.JobDetails.Location) ||
            (job.jobDetails && job.jobDetails.location) ||
            {};

        const city = locationObj.city || locationObj.City || "";
        const country = locationObj.country || locationObj.Country || "";

        const shortSummary = summary
            ? (summary.length > 160 ? summary.substring(0, 160) + "…" : summary)
            : "No summary provided.";

        return (
            <div className="ui card" style={{cursor: "pointer"}} onClick={() => this.selectJob(id)}>
                <div className="content">
                    <div className="header">{title || "Untitled Job"}</div>

                    <div className="meta" style={{marginTop: "6px"}}>
                        {(city || country) ? (
                            <span>
                            <i className="map marker alternate icon"></i>
                                {city}{city && country ? ", " : ""}{country}
                        </span>
                        ) : (
                            <span>&nbsp;</span>
                        )}
                    </div>

                    <div className="description" style={{marginTop: "10px", minHeight: "60px"}}>
                        {shortSummary}
                    </div>
                </div>

                <div className="extra content">
                    <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                        <div>
                            {expiryDate ? (
                                <Popup
                                    content={`Expiry: ${moment(expiryDate).format("DD MMM YYYY")}`}
                                    trigger={<span><i className="clock outline icon"></i> {moment(expiryDate).fromNow()}</span>}
                                />
                            ) : (
                                <span>&nbsp;</span>
                            )}
                        </div>

                        <div>
                            <span className="ui tiny label">{status || "Status"}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}